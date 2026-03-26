interface Strings {
    allFieldsComplete: string;
    fieldsToComplete: (count: number) => string;
    fieldsStillNeeded: string;
}

const en: Strings = {
    allFieldsComplete: "All fields complete",
    fieldsToComplete: (n) => `${n} field${n !== 1 ? "s" : ""} to complete`,
    fieldsStillNeeded: "The following fields still need to be completed:",
};

const nl: Strings = {
    allFieldsComplete: "Alle velden zijn ingevuld",
    fieldsToComplete: (n) => `${n} veld${n !== 1 ? "en" : ""} nog in te vullen`,
    fieldsStillNeeded: "De volgende velden moeten nog worden ingevuld:",
};

const stringsMap: Record<number, Strings> = { 1043: nl, 2067: nl };

export function getStrings(lcid?: number): Strings {
    return (lcid != null ? stringsMap[lcid] : undefined) ?? en;
}
