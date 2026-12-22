import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {CategoryResponseType} from "../../types/category-response.type";

export class CreateExpenses {
    public openNewRoute: (route: string) => void;
    private createExpenseInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('create-expense-input');
    private saveButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('save-button');
    private cancelButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('cancel-button');
    private createExpenseInputError: HTMLElement | null = <HTMLElement>document.getElementById('create-expense-input-error');

    constructor(openNewRoute: (route: string) => void) {

        console.log('create-expenses')
        this.openNewRoute = openNewRoute;

        if (this.saveButtonInputElement) {
            this.saveButtonInputElement.addEventListener('click', this.saveExpense.bind(this));
        }
        if (this.cancelButtonInputElement) {
            this.cancelButtonInputElement.addEventListener('click', () => {
                this.openNewRoute('/expenses');
            });
        }


    }

    private validateForm(): boolean {
        let isValid: boolean = true;

        if (this.createExpenseInputElement !== null && this.createExpenseInputError !== null) {
            const inputValue: string = this.createExpenseInputElement.value;
            if (inputValue.trim() === '' || inputValue === '0') {
                this.createExpenseInputElement.classList.add('is-invalid');
                this.createExpenseInputError.style.display = 'flex';
                isValid = false;
            } else {
                this.createExpenseInputElement.classList.remove('is-invalid');
                this.createExpenseInputError.style.display = 'none';
            }
        } else {
            isValid = false;
        }

        return isValid;
    }


    private async saveExpense(event: MouseEvent): Promise<void> {
        event.preventDefault();

        if (this.validateForm()) {
            if (this.createExpenseInputElement === null) {
                return;
            }

            const createData = {
                title: this.createExpenseInputElement.value,
            };

            const result: ResultResponseType<CategoryResponseType> | null = await HttpUtils.request('/categories/expense', 'POST', true, createData);
            if (!result) {
                return alert('Возникла ошибка при добавлении категории расходов. Обратитесь в поддержку!');
            }


            if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
                this.openNewRoute(result.redirect);
                return;
            }
            if (result.error || result.response === null || result.response === undefined) {
                return alert('Возникла ошибка при добавлении категории расходов. Обратитесь в поддержку!');
            }

            return this.openNewRoute('/expenses');
        }

    }

}

