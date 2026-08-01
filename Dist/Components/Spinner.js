var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import React, { useEffect } from "react";
import { BasicStyles } from "react-vextensions";
import keycode from "keycode";
import { E, NumberCES_KeepBetween } from "../Internals/FromJSVE.js";
const VALUE_IS_UNCHANGED = Symbol("VALUE_IS_UNCHANGED");
export function ValidateValueForSpinnerEl(root, value, validator, title) {
    if (validator == null) {
        /*if (root?.validity.customError) {
            root?.setCustomValidity(null as any);
        }*/
        return;
    }
    if (root == null)
        return;
    let validityMessage;
    const result = validator(value);
    if (result == true)
        validityMessage = "";
    else if (result == false)
        validityMessage = "Value is invalid.";
    else
        validityMessage = result;
    root.setCustomValidity(validityMessage);
    // if a validity message exists, show that; else, show user-provided title
    root.title = validityMessage || title || "";
}
export function GetEditedValueFromInputRawStr(str, props) {
    const { enforceRange, min, max } = props;
    if (str == "")
        return "";
    if (str == "-")
        return "-";
    let result = Number(str);
    if (enforceRange) {
        result = NumberCES_KeepBetween(result, min, max);
    }
    return result;
}
export const Spinner = (props) => {
    const { autoSize, instant, enforceRange, validator, onChange, value, title, style, onBlur, onKeyDown, 
    // props with defaults
    step = "any", // step:any allows decimal values, but keeps the up/down buttons working (+1/-1)
    min = 0, max = Number.MAX_SAFE_INTEGER, placeholder = "—", enabled = true, useEscape = true } = props, rest = __rest(props, ["autoSize", "instant", "enforceRange", "validator", "onChange", "value", "title", "style", "onBlur", "onKeyDown", "step", "min", "max", "placeholder", "enabled", "useEscape"]);
    const rootRef = React.useRef(null);
    const [editedValue, setEditedValue] = React.useState(VALUE_IS_UNCHANGED);
    useEffect(() => {
        ValidateValueForSpinnerEl(rootRef.current, value, validator, title);
    }, [value, validator, title]);
    const styleFinal = E({ color: "#000" }, BasicStyles(props), style);
    //if (max == Number.MAX_SAFE_INTEGER && !("width" in style)) {
    if (!autoSize && !("width" in styleFinal)) {
        styleFinal.width = 60;
    }
    return (React.createElement("input", Object.assign({}, rest, { ref: c => void (rootRef.current = c), type: "number", title: title !== null && title !== void 0 ? title : undefined, style: styleFinal, disabled: enabled != true, step: step, min: min, max: max, placeholder: placeholder, value: editedValue !== VALUE_IS_UNCHANGED
            ? editedValue
            // convert null to "", to avoid react "uncontrolled mode" (browser converts null to "" anyway)
            : (value !== null && value !== void 0 ? value : ""), onChange: e => {
            let newVal = GetEditedValueFromInputRawStr(e.target.value, props);
            if (newVal == editedValue)
                return; // if no change, ignore event
            // don't validate "" and "-"; they are always "valid" (ie. user restarting, or beginning a negative number)
            if (newVal != "" && newVal != "-") {
                ValidateValueForSpinnerEl(rootRef.current, newVal, validator, title);
            }
            // even in instant mode, delay onChange for "" or "-" (user is just restarting, or beginning a negative number)
            if (instant && newVal != "" && newVal != "-") {
                if (onChange)
                    onChange(newVal, e);
                // reset edited-value; this lets consumer's onChange->recalc->new-value flow take over again
                // (probably add more elegant handling in the future, eg. set edited-value UNTIL consumer's new-value arrives)
                setEditedValue(VALUE_IS_UNCHANGED);
            }
            else {
                setEditedValue(newVal);
            }
        }, onBlur: e => {
            const newVal = GetEditedValueFromInputRawStr(e.target.value, props);
            // onBlur only triggers onChange if in delayed/non-instant mode, edited-value is changed from orig, and it's a valid number
            if (!instant && newVal != value && typeof newVal == "number") {
                if (onChange)
                    onChange(newVal, e);
            }
            setEditedValue(VALUE_IS_UNCHANGED);
            if (onBlur)
                return onBlur(e);
        }, onKeyDown: e => {
            if (!instant && useEscape && e.keyCode == keycode.codes.esc) {
                setEditedValue(VALUE_IS_UNCHANGED);
                //e.preventDefault(); // commented; leave this up to consumer, to decide whether to add
            }
            if (onKeyDown)
                return onKeyDown(e);
        } })));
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
