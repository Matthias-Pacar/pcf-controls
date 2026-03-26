import * as React from "react";
import {
    FluentProvider,
    webLightTheme,
    webDarkTheme,
} from "@fluentui/react-components";
import {
    CheckboxChecked24Filled,
    CheckboxUnchecked24Regular,
    CheckmarkCircle24Filled,
    ErrorCircle24Regular,
} from "@fluentui/react-icons";
import { useFieldValidationPanelStyles } from "./FieldValidationPanel.styles";
import { getStrings } from "./strings";

export interface FieldConfig {
    field: string;
    label: string;
}

export interface ValidationResult {
    field: string;
    label: string;
    isComplete: boolean;
}

export interface IFieldValidationPanelProps {
    validationResults: ValidationResult[];
    showCompletedFields: boolean;
    languageId?: number;
    isDarkMode?: boolean;
}

const FieldValidationPanelInner: React.FC<IFieldValidationPanelProps> = ({
    validationResults,
    showCompletedFields,
    languageId,
}) => {
    const styles = useFieldValidationPanelStyles();
    const strings = getStrings(languageId);

    const incompleteFields = validationResults.filter(
        (r) => !r.isComplete
    );
    const completedFields = validationResults.filter(
        (r) => r.isComplete
    );
    const totalCount = validationResults.length;
    const allComplete =
        incompleteFields.length === 0 && totalCount > 0;

    // --- All complete: success state ---
    if (allComplete) {
        return (
            <div
                className={`${styles.container} ${styles.containerSuccess}`}
            >
                <div className={styles.fieldItem}>
                    <CheckmarkCircle24Filled
                        className={styles.iconSuccess}
                    />
                    <span className={styles.successText}>
                        {strings.allFieldsComplete}
                    </span>
                </div>
            </div>
        );
    }

    // --- Incomplete / partially complete ---
    return (
        <div
            className={`${styles.container} ${styles.containerWarning}`}
        >
            {/* Header */}
            <div className={styles.header}>
                <ErrorCircle24Regular
                    className={styles.iconWarning}
                />
                <span className={styles.headerText}>
                    {strings.fieldsToComplete(incompleteFields.length)}
                </span>
            </div>

            {/* Field list */}
            <div className={styles.fieldList}>
                {showCompletedFields &&
                    validationResults.map((result) => (
                        <div
                            key={result.field}
                            className={styles.fieldItem}
                        >
                            {result.isComplete ? (
                                <>
                                    <CheckboxChecked24Filled
                                        className={
                                            styles.iconSuccess
                                        }
                                    />
                                    <span
                                        className={
                                            styles.fieldLabelComplete
                                        }
                                    >
                                        {result.label}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <CheckboxUnchecked24Regular
                                        className={
                                            styles.iconUnchecked
                                        }
                                    />
                                    <span
                                        className={
                                            styles.fieldLabel
                                        }
                                    >
                                        {result.label}
                                    </span>
                                </>
                            )}
                        </div>
                    ))}

                {!showCompletedFields &&
                    incompleteFields.map((result) => (
                        <div
                            key={result.field}
                            className={styles.fieldItem}
                        >
                            <CheckboxUnchecked24Regular
                                className={styles.iconUnchecked}
                            />
                            <span className={styles.fieldLabel}>
                                {result.label}
                            </span>
                        </div>
                    ))}
            </div>
        </div>
    );
};

export const FieldValidationPanel: React.FC<
    IFieldValidationPanelProps
> = (props) => {
    const theme = props.isDarkMode ? webDarkTheme : webLightTheme;

    return (
        <FluentProvider theme={theme}>
            <FieldValidationPanelInner {...props} />
        </FluentProvider>
    );
};
