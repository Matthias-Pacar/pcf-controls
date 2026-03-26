import { makeStyles, tokens } from "@fluentui/react-components";

export const useFieldValidationPanelStyles = makeStyles({
    // Base container - card with left accent border
    container: {
        display: "flex",
        flexDirection: "column",
        gap: tokens.spacingVerticalS,
        paddingTop: tokens.spacingVerticalM,
        paddingBottom: tokens.spacingVerticalM,
        paddingLeft: tokens.spacingHorizontalL,
        paddingRight: tokens.spacingHorizontalL,
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground1,
        borderTopWidth: "0",
        borderRightWidth: "0",
        borderBottomWidth: "0",
        borderLeftWidth: "4px",
        borderTopStyle: "solid",
        borderRightStyle: "solid",
        borderBottomStyle: "solid",
        borderLeftStyle: "solid",
    },

    // Warning state: amber/orange left border
    containerWarning: {
        borderLeftColor: tokens.colorStatusWarningBorderActive,
    },

    // Success state: green left border
    containerSuccess: {
        borderLeftColor: tokens.colorStatusSuccessBorderActive,
    },

    // Header row with icon + text
    header: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: tokens.spacingHorizontalS,
        paddingBottom: tokens.spacingVerticalXS,
    },

    headerText: {
        fontSize: tokens.fontSizeBase300,
        fontWeight: tokens.fontWeightSemibold,
        color: tokens.colorNeutralForeground1,
        margin: "0",
    },

    // Field list
    fieldList: {
        display: "flex",
        flexDirection: "column",
        gap: tokens.spacingVerticalXS,
        paddingLeft: tokens.spacingHorizontalXXS,
    },

    // Individual field row
    fieldItem: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: tokens.spacingHorizontalS,
    },

    // Incomplete field label
    fieldLabel: {
        fontSize: tokens.fontSizeBase200,
        color: tokens.colorNeutralForeground1,
        margin: "0",
    },

    // Completed field label (green)
    fieldLabelComplete: {
        fontSize: tokens.fontSizeBase200,
        color: tokens.colorStatusSuccessForeground1,
        margin: "0",
    },

    // Success text ("All fields complete")
    successText: {
        fontSize: tokens.fontSizeBase300,
        fontWeight: tokens.fontWeightSemibold,
        color: tokens.colorStatusSuccessForeground1,
        margin: "0",
    },

    // Icon styles
    iconWarning: {
        color: tokens.colorStatusWarningForeground2,
        flexShrink: 0,
    },

    iconSuccess: {
        color: tokens.colorStatusSuccessForeground1,
        flexShrink: 0,
    },

    iconUnchecked: {
        color: tokens.colorNeutralForeground3,
        flexShrink: 0,
    },
});
