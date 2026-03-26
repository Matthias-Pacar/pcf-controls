// Type declarations for Xrm API used by the control

export interface XrmControl {
    setVisible: (visible: boolean) => void;
    getVisible: () => boolean;
    getName: () => string;
    setLabel: (label: string) => void;
    getLabel: () => string;
}

export interface XrmControlsCollection {
    forEach: (callback: (control: XrmControl, index: number) => void) => void;
    get: ((name: string) => XrmControl | null) & (() => XrmControl[]);
    getLength: () => number;
}

export interface XrmSection {
    setVisible: (visible: boolean) => void;
    getVisible: () => boolean;
    getName: () => string;
    controls: XrmControlsCollection;
}

export interface XrmSectionsCollection {
    get: ((name: string) => XrmSection | null) & (() => XrmSection[]);
    forEach: (callback: (section: XrmSection, index: number) => void) => void;
}

export interface XrmTab {
    sections: XrmSectionsCollection;
    getName: () => string;
}

export interface XrmTabsCollection {
    forEach: (callback: (tab: XrmTab, index: number) => void) => void;
    get: ((name: string) => XrmTab | null) & (() => XrmTab[]);
}

export interface XrmUi {
    tabs: XrmTabsCollection;
}

export interface XrmPage {
    getControl: (name: string) => XrmControl | null;
    ui: XrmUi;
}

export interface XrmGlobal {
    Page?: XrmPage;
}

// Helper to get Xrm from window
export function getXrm(): XrmGlobal | undefined {
    const win = window as unknown as { Xrm?: XrmGlobal };
    return win.Xrm;
}
