import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";

export class Login {
    constructor(openNewRoute) {
        AuthUtils.removeAuthInfo();
        console.log('login')
        this.openNewRoute = openNewRoute;

        if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
        // if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey)) {
            return this.openNewRoute('/');

        }

        this.emailElement = document.getElementById('email');
        this.emailErrorElement = document.getElementById('email-error');
        this.passwordElement = document.getElementById('password');
        this.passwordErrorElement = document.getElementById('password-error');
        this.rememberMeElement = document.getElementById('form-check-remember');
        this.commonErrorElement = document.getElementById('common-error');

        document.getElementById('process-button').addEventListener('click', this.login.bind(this));
    }

    validateForm() {
        let isValid = true;
        if (this.emailElement.value && this.emailElement.value.match(/^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/)) {
            this.emailElement.classList.remove('is-invalid');
            this.emailErrorElement.style.display = 'none';

        } else {
            this.emailElement.classList.add('is-invalid');
            this.emailErrorElement.style.display = 'flex';
            isValid = false;
        }

        if (this.passwordElement.value) {
            this.passwordElement.classList.remove('is-invalid');
            this.passwordErrorElement.style.display = 'none';

        } else {
            this.passwordElement.classList.add('is-invalid');
            this.passwordErrorElement.style.display = 'block';
            isValid = false;
        }

        return isValid;
    }

    async login() {
        this.commonErrorElement.style.display = 'none';
        if (this.validateForm()) {

            const result = await HttpUtils.request('/login', 'POST', false, {
                email: this.emailElement.value,
                password: this.passwordElement.value,
                rememberMe: this.rememberMeElement.checked
            })

            // const result = await response.json();
            if (result.error || !result.response || (result.response && !result.response.tokens.accessToken || !result.response.tokens.refreshToken ||
                !result.response.user.name || !result.response.user.lastName || !result.response.user.id)) {
                this.commonErrorElement.style.display = 'block';
                return;
            }

            AuthUtils.setAuthInfo(result.response.tokens.accessToken, result.response.tokens.refreshToken, {
                name: result.response.user.name, lastName: result.response.user.lastName,
                id: result.response.user.id
            })

            this.openNewRoute('/');

        }
    }
}

















