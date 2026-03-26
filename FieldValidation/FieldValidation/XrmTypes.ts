/**
 * Type declarations for Xrm API access via executionContext.getFormContext()
 */

export interface XrmAttribute {
    getValue: () => unknown;
    getDisplayName?: () => string;
}

export interface XrmFormContext {
    getAttribute: (name: string) => XrmAttribute | null;
    data: XrmData;
}

export interface XrmSaveEventContext {
    getFormContext: () => XrmFormContext;
    getEventArgs: () => {
        preventDefault: () => void;
    };
}

export interface XrmEntity {
    addOnSave: (handler: (context: XrmSaveEventContext) => void) => void;
    removeOnSave: (handler: (context: XrmSaveEventContext) => void) => void;
}

export interface XrmData {
    entity: XrmEntity;
}

export interface XrmAppNotification {
    type: number; // 2 = warning
    level: number; // 2 = error
    message: string;
    showCloseButton: boolean;
}

export interface XrmApp {
    addGlobalNotification: (notification: XrmAppNotification) => Promise<string>;
    clearGlobalNotification: (id: string) => Promise<void>;
}

export interface XrmGlobalObject {
    Page: {
        data: XrmData;
        getAttribute?: (name: string) => XrmAttribute | null;
    };
    App: XrmApp;
}

// Declare global Xrm object
declare global {
    interface Window {
        Xrm: XrmGlobalObject;
    }
}
