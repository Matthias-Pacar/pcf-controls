import * as React from "react";
import {
    FluentProvider,
    webLightTheme,
    webDarkTheme,
} from "@fluentui/react-components";
import { ChevronRight20Regular } from "@fluentui/react-icons";
import { useCollapsibleSectionStyles } from "./CollapsibleSection.styles";

export interface ICollapsibleSectionProps {
    label: string;
    initialExpanded: boolean;
    onToggle: (newExpanded: boolean) => void;
    isDarkMode?: boolean;
}

// ---------------------------------------------------------------------------
// DOM helper — hides the field label and forces the control to span the
// full section width by walking up the DOM and applying width overrides
// at every level until we reach the section body.
// ---------------------------------------------------------------------------

function adjustFormLayout(controlElement: HTMLElement): void {
    let node: HTMLElement | null = controlElement;
    let labelFound = false;

    for (let depth = 0; depth < 30 && node; depth++) {
        const parentEl: HTMLElement | null = node.parentElement;
        if (!parentEl) break;

        // At every level, force our branch to be full width
        node.style.setProperty("width", "100%", "important");
        node.style.setProperty("max-width", "100%", "important");

        if (!labelFound) {
            // Look for a sibling that contains a <label> (the field label)
            const siblings: HTMLElement[] = [];
            for (const child of Array.from(parentEl.children)) {
                siblings.push(child as HTMLElement);
            }

            for (const sib of siblings) {
                if (sib === node || sib.contains(controlElement)) {
                    continue;
                }

                const hasLabel =
                    sib.tagName === "LABEL" ||
                    sib.querySelector("label") != null;

                if (hasLabel) {
                    // Hide the label wrapper
                    sib.style.display = "none";
                    labelFound = true;

                    // Make the field container span full grid width
                    parentEl.style.setProperty(
                        "grid-column",
                        "1 / -1",
                        "important"
                    );
                    parentEl.style.setProperty(
                        "width",
                        "100%",
                        "important"
                    );
                    parentEl.style.setProperty(
                        "max-width",
                        "100%",
                        "important"
                    );
                    break;
                }
            }
        }

        // Once we found and hid the label, keep walking up a few more
        // levels to force width on the field container's ancestors too.
        if (labelFound) {
            parentEl.style.setProperty(
                "grid-column",
                "1 / -1",
                "important"
            );
            parentEl.style.setProperty(
                "width",
                "100%",
                "important"
            );
            parentEl.style.setProperty(
                "max-width",
                "100%",
                "important"
            );

            // Stop after applying width 3 levels above the label
            depth += 27; // will exit on next iteration
        }

        node = parentEl;
    }

    if (!labelFound) {
        console.warn(
            "CollapsibleSection: Could not locate field-label sibling in DOM"
        );
    }
}

// ---------------------------------------------------------------------------
// React components
// ---------------------------------------------------------------------------

const CollapsibleSectionInner: React.FC<ICollapsibleSectionProps> = ({
    label,
    initialExpanded,
    onToggle,
}) => {
    const styles = useCollapsibleSectionStyles();
    const containerRef = React.useRef<HTMLDivElement>(null);

    const [isExpanded, setIsExpanded] = React.useState(initialExpanded);

    // Sync if the PCF framework pushes a new initialExpanded value
    React.useEffect(() => {
        setIsExpanded(initialExpanded);
    }, [initialExpanded]);

    // Hide the field label and force full width once the DOM is ready.
    React.useLayoutEffect(() => {
        const tryAdjust = (): boolean => {
            if (!containerRef.current) return false;
            try {
                adjustFormLayout(containerRef.current);
                return true;
            } catch {
                return false;
            }
        };

        if (!tryAdjust()) {
            const t1 = setTimeout(tryAdjust, 200);
            const t2 = setTimeout(tryAdjust, 600);
            const t3 = setTimeout(tryAdjust, 1500);
            return () => {
                clearTimeout(t1);
                clearTimeout(t2);
                clearTimeout(t3);
            };
        }
        return undefined;
    }, []);

    const handleClick = (): void => {
        const newState = !isExpanded;
        setIsExpanded(newState);
        onToggle(newState);
    };

    const handleKeyDown = (
        event: React.KeyboardEvent<HTMLDivElement>
    ): void => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleClick();
        }
    };

    const chevronStyle: React.CSSProperties = {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 20,
        height: 20,
        marginRight: 8,
        transition: "transform 200ms ease-in-out",
        transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
    };

    return (
        <div ref={containerRef} className={styles.container}>
            <div
                className={styles.header}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                aria-label={`${label} section, ${isExpanded ? "expanded" : "collapsed"}`}
            >
                <span style={chevronStyle}>
                    <ChevronRight20Regular />
                </span>
                <span className={styles.label}>{label}</span>
            </div>
        </div>
    );
};

export const CollapsibleSection: React.FC<ICollapsibleSectionProps> = (
    props
) => {
    const theme = props.isDarkMode ? webDarkTheme : webLightTheme;

    return (
        <FluentProvider theme={theme}>
            <CollapsibleSectionInner {...props} />
        </FluentProvider>
    );
};
