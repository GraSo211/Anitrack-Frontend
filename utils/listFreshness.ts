let changed = false;

/** The browser may show a cached /mi-lista after going back: call this after saving any change. */
export const markListChanged = () => {
    changed = true;
};

/** True once after a change. */
export const consumeListChanged = () => {
    const result = changed;
    changed = false;
    return result;
};
