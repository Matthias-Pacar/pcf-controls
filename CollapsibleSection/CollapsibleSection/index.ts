import { IInputs, IOutputs } from "./generated/ManifestTypes";
import {
    CollapsibleSection as CollapsibleSectionComponent,
    ICollapsibleSectionProps,
} from "./CollapsibleSection";
import { getXrm } from "./XrmTypes";
import * as React from "react";

const EXPANDED_STATE_KEY = "isExpanded";

export class CollapsibleSection
    implements ComponentFramework.ReactControl<IInputs, IOutputs>
{
    private notifyOutputChanged: () => void;
    private isExpanded = true;
    private context: ComponentFramework.Context<IInputs>;
    private setControlState: (
        state: ComponentFramework.Dictionary
    ) => boolean;

    constructor() {
        // Empty
    }

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary
    ): void {
        this.notifyOutputChanged = notifyOutputChanged;
        this.context = context;
        this.setControlState = context.mode.setControlState.bind(
            context.mode
        );

        // Restore persisted state
        if (state && state[EXPANDED_STATE_KEY] !== undefined) {
            this.isExpanded = state[EXPANDED_STATE_KEY] as boolean;
        } else {
            const defaultExpanded =
                context.parameters.defaultExpanded?.raw;
            this.isExpanded = defaultExpanded !== false;
        }

        // Apply initial visibility
        this.applyFieldVisibility();
    }

    public updateView(
        context: ComponentFramework.Context<IInputs>
    ): React.ReactElement {
        this.context = context;

        const label =
            context.parameters.sectionLabel?.raw ?? "Section";
        const isDarkMode = this.detectDarkMode();

        const props: ICollapsibleSectionProps = {
            label,
            initialExpanded: this.isExpanded,
            onToggle: this.handleToggle.bind(this),
            isDarkMode,
        };

        return React.createElement(
            CollapsibleSectionComponent,
            props
        );
    }

    public getOutputs(): IOutputs {
        return {};
    }

    public destroy(): void {
        // Cleanup if necessary
    }

    /**
     * Called by the React component when the user clicks the header.
     * React manages its own state for immediate chevron updates;
     * this method handles persistence and Xrm field visibility.
     */
    private handleToggle(newExpanded: boolean): void {
        this.isExpanded = newExpanded;

        // Persist state for session
        this.setControlState({
            [EXPANDED_STATE_KEY]: this.isExpanded,
        });

        // Toggle sibling fields via Xrm API
        this.applyFieldVisibility();
    }

    /**
     * Iterates all controls in the configured section and sets their
     * visibility. Skips our own bound field so the header stays visible.
     */
    private applyFieldVisibility(): void {
        const sectionName =
            this.context.parameters.sectionName?.raw ?? "";
        if (!sectionName.trim()) {
            return;
        }

        const xrm = getXrm();
        if (!xrm?.Page?.ui?.tabs) {
            return;
        }

        const boundName = this.resolveBoundFieldName();

        try {
            xrm.Page.ui.tabs.forEach((tab) => {
                const section = tab.sections.get(sectionName);
                if (!section) {
                    return;
                }

                // Hide/show all controls in the section
                section.controls.forEach((control) => {
                    control.setVisible(this.isExpanded);
                });

                // Always keep our own bound field visible so the header remains accessible
                if (boundName) {
                    const ownControl = section.controls.get(boundName);
                    if (ownControl) {
                        ownControl.setVisible(true);
                    }
                }
            });
        } catch (error) {
            console.warn(
                "CollapsibleSection: Could not toggle field visibility in section",
                error
            );
        }
    }

    private resolveBoundFieldName(): string | null {
        try {
            const param = this.context.parameters
                .boundField as unknown as {
                attributes?: { LogicalName?: string };
            };
            return param?.attributes?.LogicalName ?? null;
        } catch {
            return null;
        }
    }

    private detectDarkMode(): boolean {
        if (typeof window !== "undefined" && window.matchMedia) {
            return window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches;
        }
        return false;
    }
}
