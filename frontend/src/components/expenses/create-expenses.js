import {HttpUtils} from "../../utils/http-utils";

export class CreateExpenses {
    constructor(openNewRoute) {

        console.log('create-expenses')
        this.openNewRoute = openNewRoute;

        this.createExpenseInputElement = document.getElementById('create-expense-input');
        this.saveButtonInputElement = document.getElementById('save-button');
        this.cancelButtonInputElement = document.getElementById('cancel-button');
        this.createExpenseInputError = document.getElementById('create-expense-input-error');

        this.saveButtonInputElement.addEventListener('click', this.saveExpense.bind(this));
        this.cancelButtonInputElement.addEventListener('click', () => {
            this.openNewRoute('/expenses');
        });


    }

    validateForm() {
        let isValid = true;

        if (!this.createExpenseInputElement.value.trim() || this.createExpenseInputElement.value === 0) {
            this.createExpenseInputElement.classList.add('is-invalid');
            this.createExpenseInputError.style.display = 'flex';
            isValid = false;
        } else {
            this.createExpenseInputElement.classList.remove('is-invalid');
            this.createExpenseInputError.style.display = 'none';


        }

        return isValid;


    }


    async saveExpense(event) {
        event.preventDefault();

        if (this.validateForm()) {
            // console.log('VALID')

            const createData = {
                title: this.createExpenseInputElement.value,
            };

            const result = await HttpUtils.request('/categories/expense', 'POST', true, createData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response || (result.response && result.response.error)) {
                console.log(result.response.message);
                return alert('Возникла ошибка при добавлении категории доходов. Обратитесь в поддержку!');
            }

            return this.openNewRoute('/expenses');
        }


    }


}