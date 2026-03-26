import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { FieldValidationPanel, FieldConfig, ValidationResult } from "./FieldValidationPanel";
import * as React from "react";
import { XrmSaveEventContext } from "./XrmTypes";
import { getStrings } from "./strings";

export class FieldValidation implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private fieldConfig: FieldConfig[] = [];
    private validationResults: ValidationResult[] = [];
    private saveNotificationId: string | null = null;
    private onSaveHandler: ((context: XrmSaveEventContext) => void) | null = null;
    private showCompletedFields = false;
    private languageId: number | undefined;

    constructor() {
        // Empty
    }

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary
    ): void {
        this.notifyOutputChanged = notifyOutputChanged;
        this.parseFieldConfig(context);
        this.registerOnSaveHandler();
    }

    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        this.parseFieldConfig(context);
        this.showCompletedFields = context.parameters.showCompletedFields?.raw ?? false;
        this.languageId = context.userSettings.languageId;

        // Evaluate field values on every render so the panel reflects current state
        if (typeof window !== "undefined" && window.Xrm?.Page) {
            // eslint-disable-next-line @microsoft/power-apps/use-client-context
            this.validationResults = this.getValidationResults(window.Xrm.Page);
        }

        return React.createElement(FieldValidationPanel, {
            validationResults: this.validationResults,
            showCompletedFields: this.showCompletedFields,
            languageId: this.languageId,
        });
    }

    public getOutputs(): IOutputs {
        return {};
    }

    public destroy(): void {
        if (this.onSaveHandler !== null && typeof window !== "undefined" && window.Xrm?.Page?.data?.entity) {
            try {
                // eslint-disable-next-line @microsoft/power-apps/use-client-context
                window.Xrm.Page.data.entity.removeOnSave(this.onSaveHandler);
            } catch {
                // Ignore errors during cleanup
            }
        }
    }

    private parseFieldConfig(context: ComponentFramework.Context<IInputs>): void {
        const configJson = context.parameters.fieldConfig?.raw;

        if (!configJson) {
            this.fieldConfig = [];
            return;
        }

        try {
            const parsed = JSON.parse(configJson) as FieldConfig[];
            if (Array.isArray(parsed)) {
                this.fieldConfig = parsed;
            } else {
                this.fieldConfig = [];
                console.warn("Field configuration is not an array");
            }
        } catch {
            this.fieldConfig = [];
            console.warn("Failed to parse field configuration JSON");
        }
    }

    private getValidationResults(formContext: { getAttribute: (name: string) => { getValue: () => unknown; getDisplayName?: () => string } | null }): ValidationResult[] {
        const results: ValidationResult[] = [];

        for (const config of this.fieldConfig) {
            const attribute = formContext.getAttribute(config.field);

            if (attribute === null) {
                console.warn(`Field not found: ${config.field}`);
                continue;
            }

            const value = attribute.getValue();
            const isComplete = value !== null && value !== undefined && value !== "";
            const label = config.label ?? attribute.getDisplayName?.() ?? config.field;

            results.push({
                field: config.field,
                label,
                isComplete,
            });
        }

        return results;
    }

    private registerOnSaveHandler(): void {
        if (typeof window === "undefined" || !window.Xrm?.Page?.data?.entity || !window.Xrm?.App) {
            return;
        }

        this.onSaveHandler = (executionContext: XrmSaveEventContext): void => {
            const formContext = executionContext.getFormContext();
            const results = this.getValidationResults(formContext);
            const incompleteFields = results.filter((result) => !result.isComplete);

            // Store results to render in the inline panel
            this.validationResults = results;
            this.notifyOutputChanged();

            // Clear previous notification if exists
            if (this.saveNotificationId !== null) {
                window.Xrm.App.clearGlobalNotification(this.saveNotificationId)
                    .catch(() => {
                        // Ignore errors
                    });
                this.saveNotificationId = null;
            }

            // Show notification if there are incomplete fields
            if (incompleteFields.length > 0) {
                const strings = getStrings(this.languageId);
                const fieldNames = incompleteFields.map((field) => `• ${field.label}`).join("\n");
                const message = `${strings.fieldsStillNeeded}\n${fieldNames}`;

                window.Xrm.App.addGlobalNotification({
                    type: 2,
                    level: 2,
                    message,
                    showCloseButton: true,
                })
                    .then((id) => {
                        this.saveNotificationId = id;
                        return;
                    })
                    .catch(() => {
                        // Ignore errors
                    });
            }
        };

        try {
            // eslint-disable-next-line @microsoft/power-apps/use-client-context
            window.Xrm.Page.data.entity.addOnSave(this.onSaveHandler);
        } catch {
            // Ignore errors if event registration fails
        }
    }
}
