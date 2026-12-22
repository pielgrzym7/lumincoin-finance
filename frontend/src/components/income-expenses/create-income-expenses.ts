import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {CategoryResponseType} from "../../types/category-response.type";
import {OperationResponseType} from "../../types/operation-response.type";

export class CreateIncomeExpenses {

    public openNewRoute: (route: string) => void;
    private typeSelectElement: HTMLSelectElement | null = <HTMLSelectElement>document.getElementById('type-select');
    private categorySelectElement: HTMLSelectElement | null = <HTMLSelectElement>document.getElementById('category-select');
    private amountInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('amount-input');
    private dateInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('date-input');
    private commentInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('comment-input');
    private amountInputErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('amount-input-error');
    private dateInputErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('date-input-error');
    private commentInputErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('comment-input-error');
    private cancelButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('cancel-button');
    private createIncomeButton: HTMLElement | null = <HTMLElement>document.getElementById('create-button');

    constructor(openNewRoute: (route: string) => void) {

        console.log('create-income-expenses')
        this.openNewRoute = openNewRoute;
        const params: URLSearchParams = new URLSearchParams(location.search);
        const defaultType: string = params.get('type') || 'income';

        if (this.typeSelectElement === null || this.amountInputElement === null ||
            this.dateInputElement === null || this.commentInputElement === null ||
            this.categorySelectElement === null) {
            return;
        }
        this.typeSelectElement.value = defaultType;

        this.getCategories(defaultType).then();


        const typeSelect: HTMLSelectElement | null = this.typeSelectElement;
        if (typeSelect === null) {
            return;
        }
        this.typeSelectElement.addEventListener('change', this.onTypeChange.bind(this));

        if (this.createIncomeButton !== null) {
            this.createIncomeButton.addEventListener('click', this.saveIncomesExpenses.bind(this));
        }
        if (this.cancelButtonInputElement !== null) {
            this.cancelButtonInputElement.addEventListener('click', () => {
                this.openNewRoute('/income-expenses/income-expenses');
            })
        }
    }

    private async onTypeChange(): Promise<void> {
        if (this.typeSelectElement === null) {
            return;
        }

        const selectedType: string = this.typeSelectElement.value;
        await this.getCategories(selectedType);
    }

    private async getCategories(type: string): Promise<void> {
        const result: ResultResponseType<CategoryResponseType[]> | null =
            await HttpUtils.request<CategoryResponseType[]>('/categories/' + type);

        if (result === null) {
            return alert(`Возникла ошибка при запросе категорий ${type === 'income' ? 'доходов' : 'расходов'}`);
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert(`Возникла ошибка при запросе категорий ${type === 'income' ? 'доходов' : 'расходов'}`);
        }

        if (this.categorySelectElement === null) {
            return;
        }
        this.categorySelectElement.innerHTML = '';
        const categories: CategoryResponseType[] = result.response;
        categories.forEach((category: CategoryResponseType) => {
            const option: HTMLOptionElement = document.createElement('option');
            option.value = String(category.id);
            option.innerText = category.title;
            if (this.categorySelectElement) {
                this.categorySelectElement.appendChild(option);
            }
        });
    }

    validateForm(): boolean {
        let isValid: boolean = true;
        if (this.amountInputElement !== null && this.amountInputErrorElement !== null) {
            const amountValue: string = this.amountInputElement.value;

            if (amountValue === '' || Number.isFinite(Number(amountValue)) === false || Number(amountValue) <= 0) {
                this.amountInputElement.classList.add('is-invalid');
                this.amountInputErrorElement.style.display = 'flex';
                isValid = false;
            } else {
                this.amountInputElement.classList.remove('is-invalid');
                this.amountInputErrorElement.style.display = 'none';
            }
        } else {
            isValid = false;
        }
        if (this.dateInputElement !== null && this.dateInputErrorElement !== null) {
            if (this.dateInputElement.value === '') {
                this.dateInputElement.classList.add('is-invalid');
                this.dateInputErrorElement.style.display = 'flex';
                isValid = false;
            } else {
                this.dateInputElement.classList.remove('is-invalid');
                this.dateInputErrorElement.style.display = 'none';
            }
        } else {
            isValid = false;
        }
        if (this.commentInputElement !== null && this.commentInputErrorElement !== null) {
            if (this.commentInputElement.value.trim() === '') {
                this.commentInputElement.classList.add('is-invalid');
                this.commentInputErrorElement.style.display = 'flex';
                isValid = false;
            } else {
                this.commentInputElement.classList.remove('is-invalid');
                this.commentInputErrorElement.style.display = 'none';
            }
        } else {
            isValid = false;
        }
        return isValid;
    }

    private async saveIncomesExpenses(e: MouseEvent): Promise<void> {
        e.preventDefault();
        if (this.validateForm()) {
            if (this.typeSelectElement === null || this.categorySelectElement === null ||
                this.amountInputElement === null || this.dateInputElement === null ||
                this.commentInputElement === null) {
                return;
            }

            const createData: {
                type: string;
                amount: number;
                date: string;
                category_id: number;
                comment: string;
            } = {
                type: this.typeSelectElement.value,
                amount: Number(this.amountInputElement.value),
                date: this.dateInputElement.value,
                category_id: Number(this.categorySelectElement.value),
                comment: this.commentInputElement.value,
            };

            const result: ResultResponseType<OperationResponseType> | null =
                await HttpUtils.request<OperationResponseType>('/operations', 'POST', true, createData);

            if (result === null) {
                return alert('Возникла ошибка при создании расхода/дохода');
            }
            if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
                this.openNewRoute(result.redirect);
                return;
            }
            if (result.error || result.response === null || result.response === undefined) {
                return alert('Возникла ошибка при создании расхода/дохода');
            }
            return this.openNewRoute('/income-expenses/income-expenses');

        }
    }
}

