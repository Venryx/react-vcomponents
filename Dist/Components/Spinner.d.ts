import React from "react";
import { BaseProps } from "react-vextensions";
import { FixHTMLProps } from "../@Types.js";
export type SpinnerProps = {
    enabled?: boolean;
    autoSize?: boolean;
    instant?: boolean;
    useEscape?: boolean;
    enforceRange?: boolean;
    validator?: (value: number) => boolean | string;
    value?: (string | number | readonly string[] | undefined) | null;
    onChange?: (newValue: number, event: React.ChangeEvent<HTMLInputElement>) => any;
} & BaseProps & Omit<FixHTMLProps<React.InputHTMLAttributes<HTMLInputElement>>, "value" | "onChange">;
export declare function ValidateValueForSpinnerEl(root: HTMLInputElement | null, value: number, validator: SpinnerProps["validator"], title: string | undefined): void;
export declare const Spinner: (props: SpinnerProps) => React.JSX.Element;
