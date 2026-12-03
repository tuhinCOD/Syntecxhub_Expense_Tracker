import type { ButtonHTMLAttributes } from "react";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	color?: string;
	weight?: string;
	icon?: string;
	label?: string;
};

export default function AppButton({
	color,
	weight,
	icon,
	label,
	className = "",
	...props
}: AppButtonProps) {
	return (
		<button
			{...props}
			className={`btn ${color ? `btn-${color}` : "btn-primary"} ${
				weight ? `btn-${weight}` : ""
			} w-100 ${className}`.trim()}
		>
			<span className={icon ? "pe-2" : ""}>{label}</span>
			{icon && (
				<span>
					<i className={icon} />
				</span>
			)}
		</button>
	);
}
