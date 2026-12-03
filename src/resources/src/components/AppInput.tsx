import { type InputHTMLAttributes, useEffect, useRef } from "react";

import "./AppInput.css";

type AppInputProps = InputHTMLAttributes<HTMLInputElement> & {
	id?: string;
	label?: string;
	weight?: string;
	errid?: string;
	err?: string;
	must?: boolean;
	focus?: boolean;
};

export default function AppInput({
	id,
	label,
	weight,
	errid,
	err,
	must,
	focus,
	className = "",
	...props
}: AppInputProps) {
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (focus) inputRef.current?.focus();
	}, [focus]);

	return (
		<>
			<label
				htmlFor={id}
				className={`form-label col-form-label${
					weight ? `-${weight}` : ""
				} position-relative`}
			>
				<span>{label}</span>
				<div className={must ? "must" : "d-none"} />
			</label>
			<input
				{...props}
				id={id}
				ref={inputRef}
				className={`form-control shadow-none ${
					weight ? `form-control-${weight}` : ""
				} ${className}`.trim()}
			/>
			<div
				className="form-text text-danger fw-bold"
				id={errid}
				style={{ fontSize: "10px" }}
			>
				{err}
			</div>
		</>
	);
}
