import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { FieldValidationPanel, FieldConfig, ValidationResult } from "./FieldValidationPanel";
import * as React from "react";
import "./XrmTypes";

export class FieldValidation implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private fieldConfig: FieldConfig[] = [];
    private saveNotificationId: string | null = null;
    private onSaveHandler: ((context: any) => void) | null = null;

    /**
     * Empty constructor.
     */
    constructor() {
        // Empty
    }

    /**
     * Used to initialize the control instance. Controls can kick off remote server calls and other initialization actions here.
     * Data-set values are not initialized here, use updateView.
     * @param context The entire property bag available to control via Context Object; It contains values as set up by the customizer mapped to property names defined in the manifest, as well as utility functions.
     * @param notifyOutputChanged A callback method to alert the framework that the control has new outputs ready to be retrieved asynchronously.
     * @param state A piece of data that persists in one session for a single user. Can be set at any point in a controls life cycle by calling 'setControlState' in the Mode interface.
     */
    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary
    ): void {
        this.notifyOutputChanged = notifyOutputChanged;
        this.parseFieldConfig(context);
        this.registerOnSaveHandler();
    }

    /**
     * Called when any value in the property bag has changed. This includes field values, data-sets, global values such as container height and width, offline status, control metadata values such as label, visible, etc.
     * @param context The entire property bag available to control via Context Object; It contains values as set up by the customizer mapped to names defined in the manifest, as well as utility functions
     * @returns ReactElement root react element for the control
     */
    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        this.parseFieldConfig(context);

        const validationResults = this.getValidationResults();
        const showCompletedFields = context.parameters.showCompletedFields?.raw ?? false;

        return React.createElement(FieldValidationPanel, {
            validationResults,
            showCompletedFields,
        });
    }

    /**
     * It is called by the framework prior to a control receiving new data.
     * @returns an object based on nomenclature defined in manifest, expecting object[s] for property marked as "bound" or "output"
     */
    public getOutputs(): IOutputs {
        return {};
    }

    /**
     * Called when the control is to be removed from the DOM tree. Controls should use this call for cleanup.
     * i.e. cancelling any pending remote calls, removing listeners, etc.
     */
    public destroy(): void {
        // Clean up onSave handler if registered
        if (this.onSaveHandler !== null && typeof window !== "undefined" && window.Xrm?.Page?.data?.entity) {
            try {
                window.Xrm.Page.data.entity.removeOnSave(this.onSaveHandler);
            } catch {
                // Ignore errors during cleanup
            }
        }
    }

    /**
     * Parse the field configuration JSON string
     */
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
                // eslint-disable-next-line no-console
                console.warn("Field configuration is not an array");
            }
        } catch {
            this.fieldConfig = [];
            // eslint-disable-next-line no-console
            console.warn("Failed to parse field configuration JSON");
        }
    }

    /**
     * Get validation results for all configured fields
     */
    private getValidationResults(): ValidationResult[] {
        if (typeof window === "undefined" || !window.Xrm?.Page) {
            return [];
        }

        const results: ValidationResult[] = [];

        for (const config of this.fieldConfig) {
            const attribute = window.Xrm.Page.getAttribute(config.field);

            if (attribute === null) {
                // eslint-disable-next-line no-console
                console.warn(`Field not found: ${config.field}`);
                continue;
            }

            const value = attribute.getValue();
            const isComplete = value !== null && value !== undefined && value !== "";

            results.push({
                field: config.field,
                label: config.label,
                isComplete,
            });
        }

        return results;
    }

    /**
     * Register onSave handler to show notification for missing fields
     */
    private registerOnSaveHandler(): void {
        if (typeof window === "undefined" || !window.Xrm?.Page?.data?.entity || !window.Xrm?.App) {
            return;
        }

        this.onSaveHandler = (): void => {
            const results = this.getValidationResults();
            const incompleteFields = results.filter((result) => !result.isComplete);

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
                const fieldNames = incompleteFields.map((field) => `• ${field.label}`).join("\n");
                const message = `The following fields still need to be completed:\n${fieldNames}`;

                window.Xrm.App.addGlobalNotification({
                    type: 2,
                    level: 2,
                    message,
                    showCloseButton: true,
                })
                    .then((id) => {
                        this.saveNotificationId = id;
                    })
                    .catch(() => {
                        // Ignore errors
                    });
            }
        };

        try {
            window.Xrm.Page.data.entity.addOnSave(this.onSaveHandler);
        } catch {
            // Ignore errors if event registration fails
        }
    }
}
