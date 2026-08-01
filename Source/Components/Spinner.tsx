import React, {useEffect} from "react";
import {BaseProps, BasicStyles} from "react-vextensions";
import keycode from "keycode";
import {E, NumberCES_KeepBetween} from "../Internals/FromJSVE.js";
import {FixHTMLProps, n} from "../@Types.js";

export type SpinnerProps = {
	enabled?: boolean, autoSize?: boolean,
	instant?: boolean, useEscape?: boolean,
	enforceRange?: boolean, validator?: (value: number)=>boolean|string,
	// add "null" as an option; this wrapper handles it, and it makes the code for some consumer usages cleaner
	value?: (string | number | readonly string[] | undefined) | null,
	onChange?: (newValue: number, event: React.ChangeEvent<HTMLInputElement>)=>any,
} & BaseProps & Omit<FixHTMLProps<React.InputHTMLAttributes<HTMLInputElement>>, "value" | "onChange">;

const VALUE_IS_UNCHANGED = Symbol("VALUE_IS_UNCHANGED");

// allow "" and "-" as interim/edited values, so user can restart and/or begin a negative number!
type EditedValue = number | "" | "-" | typeof VALUE_IS_UNCHANGED;

export function ValidateValueForSpinnerEl(root: HTMLInputElement | null, value: number, validator: SpinnerProps["validator"], title: string | undefined) {
	if (validator == null) {
		/*if (root?.validity.customError) {
			root?.setCustomValidity(null as any);
		}*/
		return;
	}
	if (root == null) return;

	let validityMessage: string;
	const result = validator(value);
	if (result == true) validityMessage = "";
	else if (result == false) validityMessage = "Value is invalid.";
	else validityMessage = result;

	root.setCustomValidity(validityMessage);
	// if a validity message exists, show that; else, show user-provided title
	root.title = validityMessage || title || "";
}

export function GetEditedValueFromInputRawStr(str: string, props: SpinnerProps): EditedValue {
	const {enforceRange, min, max} = props;
	if (str == "") return "";
	if (str == "-") return "-";
	let result = Number(str);
	if (enforceRange) {
		result = NumberCES_KeepBetween(result, min as number, max as number);
	}
	return result;
}

export const Spinner = (props: SpinnerProps)=>{
	const {
		autoSize, instant, enforceRange, validator, onChange,
		value, title, style, onBlur, onKeyDown,
		// props with defaults
		step = "any", // step:any allows decimal values, but keeps the up/down buttons working (+1/-1)
		min = 0,
		max = Number.MAX_SAFE_INTEGER, 
		placeholder = "—",
		enabled = true,
		useEscape = true,
		...rest
	} = props;

	const rootRef = React.useRef<HTMLInputElement | null>(null);
	const [editedValue, setEditedValue] = React.useState<EditedValue>(VALUE_IS_UNCHANGED);

	useEffect(()=>{
		ValidateValueForSpinnerEl(rootRef.current, value as number, validator, title);
	}, [value, validator, title]);

	const styleFinal = E({color: "#000"}, BasicStyles(props), style);
	//if (max == Number.MAX_SAFE_INTEGER && !("width" in style)) {
	if (!autoSize && !("width" in styleFinal)) {
		styleFinal.width = 60;
	}

	return (
		<input {...rest} ref={c=>void(rootRef.current = c)} type="number" title={title ?? undefined} style={styleFinal}
			disabled={enabled != true}
			step={step} min={min} max={max}
			placeholder={placeholder}
			value={
				editedValue !== VALUE_IS_UNCHANGED
					? editedValue
					// convert null to "", to avoid react "uncontrolled mode" (browser converts null to "" anyway)
					: (value ?? "")
			}
			onChange={e=>{
				let newVal = GetEditedValueFromInputRawStr(e.target.value, props);
				if (newVal == editedValue) return; // if no change, ignore event
				// don't validate "" and "-"; they are always "valid" (ie. user restarting, or beginning a negative number)
				if (newVal != "" && newVal != "-") {
					ValidateValueForSpinnerEl(rootRef.current, newVal as number, validator, title);
				}

				// even in instant mode, delay onChange for "" or "-" (user is just restarting, or beginning a negative number)
				if (instant && newVal != "" && newVal != "-") {
					if (onChange) onChange(newVal as number, e);
					// reset edited-value; this lets consumer's onChange->recalc->new-value flow take over again
					// (probably add more elegant handling in the future, eg. set edited-value UNTIL consumer's new-value arrives)
					setEditedValue(VALUE_IS_UNCHANGED);
				} else {
					setEditedValue(newVal);
				}
			}}
			onBlur={e=>{
				const newVal = GetEditedValueFromInputRawStr(e.target.value, props);

				// onBlur only triggers onChange if in delayed/non-instant mode, edited-value is changed from orig, and it's a valid number
				if (!instant && newVal != value && typeof newVal == "number") {
					if (onChange) onChange(newVal, e);
				}

				setEditedValue(VALUE_IS_UNCHANGED);
				if (onBlur) return onBlur(e);
			}}
			onKeyDown={e=>{
				if (!instant && useEscape && e.keyCode == keycode.codes.esc) {
					setEditedValue(VALUE_IS_UNCHANGED);
					//e.preventDefault(); // commented; leave this up to consumer, to decide whether to add
				}
				if (onKeyDown) return onKeyDown(e);
			}}/>
	);
};


/*export class Spinner_Auto extends BaseComponent
		<{step?, min?, max?, enabled?, title?, style?, onFocus?,
			path: ()=>any, onChange?: (val: number)=>void}, {}> {
	static defaultProps = {step: 1, min: 0, max: Number.MAX_SAFE_INTEGER};

	ComponentWillMountOrReceiveProps(props) {
		var {path} = props;
		let {node, key: propName} = path();
		this.AddChangeListeners(node,
			(propName + "_PostSet").Func(this.Update),
		);
	}

	render() {
		var {path, onChange, ...rest} = this.props;
		let {node, key: propName} = path();
		return (
			<Spinner {...rest} value={node[propName]} onChange={val=> {
				node.a(propName).set = val;
				if (onChange) onChange(val);
			}}/>
		);
	}
}*/