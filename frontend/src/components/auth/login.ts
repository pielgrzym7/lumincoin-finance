import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {LoginResponseType} from "../../types/login-response.type";

export class Login {

    public openNewRoute: (route: string) => void;
    private readonly emailElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('email');
    private readonly emailErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('email-error');
    private readonly passwordElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('password');
    private readonly passwordErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('password-error');
    private readonly rememberMeElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('form-check-remember');
    private readonly commonErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('common-error');


    constructor(openNewRoute: (route: string) => void) {
        // AuthUtils.removeAuthInfo();
        console.log('login')
        this.openNewRoute = openNewRoute;

        const hasAccess: boolean = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) !== null && AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) !== undefined;
        const hasRefresh: boolean = AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) !== null && AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) !== undefined;
        if (hasAccess || hasRefresh) {
            this.openNewRoute('/');
            AuthUtils.removeAuthInfo();
            return;
        }

        const processButton: HTMLElement | null = document.getElementById('process-button');
        if (processButton) {
            processButton.addEventListener('click', this.login.bind(this));
        }
    }

    private validateForm(): boolean {
        let isValid: boolean = true;

        if (this.emailElement !== null && this.emailErrorElement !== null) {
            const emailValue: string = this.emailElement.value;
            if (emailValue !== '' && emailValue.match(/^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/) !== null) {
                this.emailElement.classList.remove('is-invalid');
                this.emailErrorElement.style.display = 'none';
            } else {
                this.emailElement.classList.add('is-invalid');
                this.emailErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }

        if (this.passwordElement !== null && this.passwordErrorElement !== null) {
            if (this.passwordElement.value !== null) {
                this.passwordElement.classList.remove('is-invalid');
                this.passwordErrorElement.style.display = 'none';
            } else {
                this.passwordElement.classList.add('is-invalid');
                this.passwordErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }

        return isValid;
    }


    private async login(): Promise<void> {

        if (this.commonErrorElement) {
            this.commonErrorElement.style.display = 'none';
        }
        if (this.validateForm()) {

            const result: ResultResponseType<LoginResponseType> | null = await HttpUtils.request('/login', 'POST', false, {
                email: this.emailElement !== null ? this.emailElement.value : '',
                password: this.passwordElement !== null ? this.passwordElement.value : '',
                rememberMe: this.rememberMeElement !== null ? this.rememberMeElement.checked : false,
            });

            if (result === null || result.error|| result.response === null || result.response === undefined) {
                if (this.commonErrorElement) {
                    this.commonErrorElement.style.display = 'block';
                } return;
            }

            const accessToken: string = result.response.tokens.accessToken;
            const refreshToken: string = result.response.tokens.refreshToken;

            AuthUtils.setAuthInfo(
                accessToken,
                refreshToken,
                {
                    name: result.response.user.name,
                    lastName: result.response.user.lastName,
                    id: result.response.user.id,
                }
            );

            this.openNewRoute('/');

        }
    }
}


















