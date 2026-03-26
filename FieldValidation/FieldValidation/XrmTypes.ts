/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Type declarations for Xrm API access
 */

export interface XrmAttribute {
    getValue: () => unknown;
}

export interface XrmSaveEventContext {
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

export interface XrmPage {
    getAttribute: (name: string) => XrmAttribute | null;
    data: XrmData;
}

export interface XrmGlobalObject {
    Page: XrmPage;
    App: XrmApp;
}

// Declare global Xrm object
declare global {
    interface Window {
        Xrm: XrmGlobalObject;
    }
}
