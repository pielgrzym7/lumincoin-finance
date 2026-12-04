import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";

export class SignUp {
    constructor(openNewRoute) {
        AuthUtils.removeAuthInfo();
        console.log('sign-up')
        this.openNewRoute = openNewRoute;
        if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            // if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey)) {
            return this.openNewRoute('/');

        }


        this.nameElement = document.getElementById('name');
        this.nameErrorElement = document.getElementById('name-error');
        this.lastNameElement = document.getElementById('last-name');
        this.lastNameErrorElement = document.getElementById('last-name-error');
        this.emailElement = document.getElementById('email');
        this.emailErrorElement = document.getElementById('email-error');
        this.passwordElement = document.getElementById('password');
        this.passwordErrorElement = document.getElementById('password-error');
        this.repeatPasswordElement = document.getElementById('repeat-password');
        this.repeatPasswordErrorElement = document.getElementById('repeat-password-error');
        this.commonErrorElement = document.getElementById('common-error');
        this.rememberMeElement = document.getElementById('form-check-remember');
        document.getElementById('process-button').addEventListener('click', this.signUp.bind(this));
    }

    validateForm() {
        let isValid = true;


        if (this.nameElement.value && this.nameElement.value.match(/^[А-Я][а-я]+\s*$/)) {
            this.nameElement.classList.remove('is-invalid');
            this.nameErrorElement.style.display = 'none';

        } else {
            this.nameElement.classList.add('is-invalid');
            this.nameErrorElement.style.display = 'flex';
            isValid = false;
        }

        if (this.lastNameElement.value && this.lastNameElement.value.match(/^[А-Я][а-я]+\s*$/)) {
            this.lastNameElement.classList.remove('is-invalid');
            this.lastNameErrorElement.style.display = 'none';

        } else {
            this.lastNameElement.classList.add('is-invalid');
            this.lastNameErrorElement.style.display = 'flex';
            isValid = false;
        }

        if (this.emailElement.value && this.emailElement.value.match(/^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/)) {
            this.emailElement.classList.remove('is-invalid');
            this.emailErrorElement.style.display = 'none';

        } else {
            this.emailElement.classList.add('is-invalid');
            this.emailErrorElement.style.display = 'flex';
            isValid = false;
        }

        if (this.passwordElement.value && this.passwordElement.value.match(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$/)) {
            this.passwordElement.classList.remove('is-invalid');
            this.passwordErrorElement.style.display = 'none';

        } else {
            this.passwordElement.classList.add('is-invalid');
            this.passwordErrorElement.style.display = 'flex';
            isValid = false;
        }

        if (this.repeatPasswordElement.value && this.repeatPasswordElement.value === this.passwordElement.value) {
            this.repeatPasswordElement.classList.remove('is-invalid');
            this.repeatPasswordErrorElement.style.display = 'none';

        } else {
            this.repeatPasswordElement.classList.add('is-invalid');
            this.repeatPasswordErrorElement.style.display = 'flex';
            isValid = false;
        }

        return isValid;
    }

    async signUp() {
        this.commonErrorElement.style.display = 'none';
        if (this.validateForm()) {

            const result = await HttpUtils.request('/signup', 'POST', false, {
                name: this.nameElement.value,
                lastName: this.lastNameElement.value,
                email: this.emailElement.value,
                password: this.passwordElement.value,
                passwordRepeat: this.repeatPasswordElement.value,


            })

            // const result = await response.json();
            if (result.error || !result.response || (result.response && !result.response.user.id || !result.response.user.email
                || !result.response.user.name || !result.response.user.lastName)) {
                this.commonErrorElement.style.display = 'block';
                return;
            }

            AuthUtils.setAuthInfo(null, null, {
                name: result.response.user.name, lastName: result.response.user.lastName,
                id: result.response.user.id, email: result.response.user.email,
            })

            const loginResult = await HttpUtils.request('/login', 'POST', false, {
                email: this.emailElement.value,
                password: this.passwordElement.value,
                rememberMe: this.rememberMeElement.checked
            })

            if (loginResult.error || !loginResult.response || (loginResult.response && !loginResult.response.tokens.accessToken || !loginResult.response.tokens.refreshToken ||
                !loginResult.response.user.name || !loginResult.response.user.lastName || !loginResult.response.user.id)) {
                this.commonErrorElement.style.display = 'block';
                return;
            }
            AuthUtils.setAuthInfo(loginResult.response.tokens.accessToken, loginResult.response.tokens.refreshToken, {
                name: loginResult.response.user.name, lastName: loginResult.response.user.lastName,
                id: loginResult.response.user.id
            })


            this.openNewRoute('/');
        }
    }


}


























