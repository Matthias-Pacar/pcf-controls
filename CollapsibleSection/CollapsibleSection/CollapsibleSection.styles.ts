import { makeStyles, tokens } from "@fluentui/react-components";

// Styling tuned to match the native Model-Driven App section header appearance.
// Uses Fluent UI design tokens so the control respects custom themes and dark mode.
// Chevron rotation is handled via inline styles to guarantee it works in MDA.

export const useCollapsibleSectionStyles = makeStyles({
    container: {
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minWidth: "100%",
        boxSizing: "border-box",
        fontFamily:
            "'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",
    },
    header: {
        display: "flex",
        alignItems: "center",
        cursor: "pointer",
        paddingTop: "10px",
        paddingBottom: "10px",
        paddingLeft: "4px",
        paddingRight: "8px",
        width: "100%",
        boxSizing: "border-box",
        borderBottomWidth: "1px",
        borderBottomStyle: "solid",
        borderBottomColor: tokens.colorNeutralStroke2,
        backgroundColor: "transparent",
        userSelect: "none",
        ":hover": {
            backgroundColor: tokens.colorNeutralBackground1Hover,
        },
        ":focus-visible": {
            outlineWidth: "2px",
            outlineStyle: "solid",
            outlineColor: tokens.colorBrandStroke1,
            outlineOffset: "-2px",
        },
    },
    label: {
        fontSize: "14px",
        fontWeight: 600,
        color: tokens.colorNeutralForeground1,
        lineHeight: "20px",
    },
});
