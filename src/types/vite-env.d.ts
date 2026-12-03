declare module "*/assets/custom/custom.js";

declare module "bootstrap/js/dist/modal.js" {
	export default class Modal {
		constructor(
			element: Element,
			options?: { backdrop?: boolean | "static"; keyboard?: boolean },
		);
		show(): void;
		hide(): void;
		dispose(): void;
	}
}

declare module "bootstrap/js/dist/toast.js" {
	export default class Toast {
		static getOrCreateInstance(element: Element): Toast;
		show(): void;
	}
}

declare module "nodemailer";
