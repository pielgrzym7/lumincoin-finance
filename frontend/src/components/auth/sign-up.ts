import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {SignUpResponseType} from "../../types/sign-up-response.type";
import {LoginResponseType} from "../../types/login-response.type";

export class SignUp {
    public openNewRoute: (route: string) => void;

    private readonly nameElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('name');
    private nameErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('name-error');
    private lastNameElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('last-name');
    private lastNameErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('last-name-error');
    private emailElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('email');
    private emailErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('email-error');
    private passwordElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('password');
    private passwordErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('password-error');
    private repeatPasswordElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('repeat-password');
    private repeatPasswordErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('repeat-password-error');
    private commonErrorElement: HTMLElement | null = <HTMLInputElement>document.getElementById('common-error');
    private rememberMeElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('form-check-remember');


    constructor(openNewRoute: (route: string) => void) {
        // AuthUtils.removeAuthInfo();
        console.log('sign-up')
        this.openNewRoute = openNewRoute;

        const hasAccess: boolean = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) !== null && AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) !== undefined;
        const hasRefresh: boolean = AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) !== null && AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) !== undefined;
        if (hasAccess || hasRefresh) {
            this.openNewRoute('/');
            AuthUtils.removeAuthInfo();
            return ;
        }

        const processButton: HTMLElement | null = document.getElementById('process-button');
        if (processButton) {
            processButton.addEventListener('click', this.signUp.bind(this));
        }
    }

    private validateForm(): boolean {
        let isValid: boolean = true;

        if (this.nameElement !== null && this.nameErrorElement !== null) {
            const nameValue: string = this.nameElement.value;
            if (nameValue !== '' && nameValue.match(/^[А-Я][а-я]+\s*$/) !== null) {
                this.nameElement.classList.remove('is-invalid');
                this.nameErrorElement.style.display = 'none';
            } else {
                this.nameElement.classList.add('is-invalid');
                this.nameErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }

        if (this.lastNameElement !== null && this.lastNameErrorElement !== null) {
            const lastNameValue: string = this.lastNameElement.value;
            if (lastNameValue !== '' && lastNameValue.match(/^[А-Я][а-я]+\s*$/) !== null) {
                this.lastNameElement.classList.remove('is-invalid');
                this.lastNameErrorElement.style.display = 'none';
            } else {
                this.lastNameElement.classList.add('is-invalid');
                this.lastNameErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }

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
            const passwordValue: string = this.passwordElement.value;
            if (passwordValue !== '' && passwordValue.match(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$/) !== null) {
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

        if (this.repeatPasswordElement !== null && this.repeatPasswordErrorElement !== null &&
            this.passwordElement !== null) {

            const repeatValue: string = this.repeatPasswordElement.value;
            if (repeatValue !== '' && repeatValue === this.passwordElement.value) {
                this.repeatPasswordElement.classList.remove('is-invalid');
                this.repeatPasswordErrorElement.style.display = 'none';
            } else {
                this.repeatPasswordElement.classList.add('is-invalid');
                this.repeatPasswordErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }


        return isValid;
    }

    private async signUp(): Promise<void> {
        if (this.commonErrorElement) {
            this.commonErrorElement.style.display = 'none';
        }

        if (this.validateForm()) {
            if (this.nameElement === null || this.lastNameElement === null || this.emailElement === null ||
                this.passwordElement === null || this.repeatPasswordElement === null ||
                this.rememberMeElement === null) {

                if (this.commonErrorElement !== null) {
                    this.commonErrorElement.style.display = 'block';
                }
                return;
            }

            const result: ResultResponseType<SignUpResponseType> | null =
                await HttpUtils.request('/signup', 'POST', false, {
                    name: this.nameElement.value,
                    lastName: this.lastNameElement.value,
                    email: this.emailElement.value,
                    password: this.passwordElement.value,
                    passwordRepeat: this.repeatPasswordElement.value,
                });
            if (result === null || result.error || result.response === null || result.response === undefined) {
                if (this.commonErrorElement) {
                    this.commonErrorElement.style.display = 'block';
                }
                return;
            }

            if (result.response.user.id === undefined ||
                result.response.user.email === undefined ||
                result.response.user.name === undefined ||
                result.response.user.lastName === undefined) {

                if (this.commonErrorElement !== null) {
                    this.commonErrorElement.style.display = 'block';
                }
                return;
            }

            const loginResult: ResultResponseType<LoginResponseType> | null =
                await HttpUtils.request('/login', 'POST', false, {
                    email: this.emailElement.value,
                    password: this.passwordElement.value,
                    rememberMe: this.rememberMeElement.checked,
                });
            if (loginResult === null || loginResult.error ||
                loginResult.response === null || loginResult.response === undefined) {

                if (this.commonErrorElement !== null) {
                    this.commonErrorElement.style.display = 'block';
                }
                return;
            }

            if (loginResult.response.tokens.accessToken === undefined ||
                loginResult.response.tokens.refreshToken === undefined ||
                loginResult.response.user.name === undefined ||
                loginResult.response.user.lastName === undefined ||
                loginResult.response.user.id === undefined) {

                if (this.commonErrorElement !== null) {
                    this.commonErrorElement.style.display = 'block';
                }
                return;
            }
            AuthUtils.setAuthInfo(
                loginResult.response.tokens.accessToken,
                loginResult.response.tokens.refreshToken,
                {
                    name: loginResult.response.user.name,
                    lastName: loginResult.response.user.lastName,
                    id: loginResult.response.user.id
                },
            );

            this.openNewRoute('/');
        }
    }

}



























