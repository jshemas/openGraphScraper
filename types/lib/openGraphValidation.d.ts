export declare const isBoolean: (value: string) => boolean;
export declare const isInteger: (value: string) => boolean;
export declare const isFloat: (value: string) => boolean;
export declare const isString: (value: string) => boolean;
export declare const isEnum: (value: string, allowedValues: readonly string[]) => boolean;
export declare const isURL: (value: string) => boolean;
export declare function isDateTime(value: string): boolean;
export declare function isValidOpenGraphProperty(property: string, value: string): boolean;
