export const cookies = async () => ({
    get: (name: string) => ({ value: "mock-cookie-value" }),
    set: () => { },
});
