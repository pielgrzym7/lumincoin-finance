import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {CategoryResponseType} from "../../types/category-response.type";


export class CreateIncome {
    public openNewRoute: (route: string) => void;
    private createIncomeInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('create-income-input');
    private saveButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('save-button');
    private cancelButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('cancel-button');
    private createIncomeInputError: HTMLElement | null = <HTMLElement>document.getElementById('create-income-input-error');

    constructor(openNewRoute: (route: string) => void) {

        console.log('create-income')
        this.openNewRoute = openNewRoute;

        if (this.saveButtonInputElement) {
            this.saveButtonInputElement.addEventListener('click', this.saveIncome.bind(this));
        }

        if (this.cancelButtonInputElement) {
            this.cancelButtonInputElement.addEventListener('click', () => {
                this.openNewRoute('/income');
            });
        }


    }

    private validateForm(): boolean {
        let isValid: boolean = true;

        if (this.createIncomeInputElement !== null && this.createIncomeInputError !== null) {
            const inputValue: string = this.createIncomeInputElement.value;
            if (inputValue.trim() === '' || inputValue === '0') {

                this.createIncomeInputElement.classList.add('is-invalid');
                this.createIncomeInputError.style.display = 'flex';
                isValid = false;

            } else {
                this.createIncomeInputElement.classList.remove('is-invalid');
                this.createIncomeInputError.style.display = 'none';
            }
        } else {
            isValid = false;
        }

        return isValid;

    }


    private async saveIncome(event: MouseEvent) {
        event.preventDefault();


        if (this.validateForm()) {
            if (this.createIncomeInputElement === null) {
                return;
            }

            const createData = {
                title: this.createIncomeInputElement.value,
            };


            const result: ResultResponseType<CategoryResponseType> | null = await HttpUtils.request('/categories/income', 'POST', true, createData);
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
            return this.openNewRoute('/income');
        }
    }
}

