import {HttpUtils} from "../../utils/http-utils";

export class CreateIncome {
    constructor(openNewRoute) {

        console.log('create-income')
        this.openNewRoute = openNewRoute;

        this.createIncomeInputElement = document.getElementById('create-income-input');
        this.saveButtonInputElement = document.getElementById('save-button');
        this.cancelButtonInputElement = document.getElementById('cancel-button');
        this.createIncomeInputError = document.getElementById('create-income-input-error');

        this.saveButtonInputElement.addEventListener('click', this.saveIncome.bind(this));
        this.cancelButtonInputElement.addEventListener('click', () => {
            this.openNewRoute('/income');
        });


    }

    validateForm() {
        let isValid = true;

        if (!this.createIncomeInputElement.value.trim() || this.createIncomeInputElement.value === 0) {
            this.createIncomeInputElement.classList.add('is-invalid');
            this.createIncomeInputError.style.display = 'flex';
            isValid = false;
        } else {
            this.createIncomeInputElement.classList.remove('is-invalid');
            this.createIncomeInputError.style.display = 'none';


        }

        return isValid;


    }


    async saveIncome(event) {
        event.preventDefault();

        if (this.validateForm()) {
            // console.log('VALID')

            const createData = {
                title: this.createIncomeInputElement.value,
            };

            const result = await HttpUtils.request('/categories/income', 'POST', true, createData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response || (result.response && result.response.error)) {
                console.log(result.response.message);
                return alert('Возникла ошибка при добавлении категории доходов. Обратитесь в поддержку!');
            }

            return this.openNewRoute('/income');
        }


    }


}