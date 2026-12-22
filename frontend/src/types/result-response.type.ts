export type ResultResponseType<T> = {
    // response: any,
    response: T | null,
    error: boolean,
    redirect?: string | null;
}
