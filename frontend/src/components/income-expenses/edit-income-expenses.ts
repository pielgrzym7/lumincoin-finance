import {OperationResponseType} from "../../types/operation-response.type";
import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {CategoryResponseType} from "../../types/category-response.type";

export class EditIncomeExpenses {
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
    private incomesExpensesOriginalData: OperationResponseType | null = null;

    constructor(openNewRoute: (route: string) => void) {

        console.log('edit-income-expenses')
        this.openNewRoute = openNewRoute;

        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const id: string | null = urlParams.get('id');
        if (id === null || id === '') {
            this.openNewRoute('/');
            return;
        }

        if (this.cancelButtonInputElement !== null) {
            this.cancelButtonInputElement.addEventListener('click', () => {
                this.openNewRoute('/income-expenses/income-expenses');
            });
        }

        const activeBtn: Element | null =
            document.querySelector('.income-expenses-tabs .nav-link.active');
        if (activeBtn !== null) {
            (activeBtn as HTMLElement).click();
        }
        const updateButton: HTMLElement | null = document.getElementById('update-button');
        if (updateButton !== null) {
            updateButton.addEventListener('click', this.updateIncomesExpenses.bind(this));
        }

        this.init(id).then();
    }


    private async init(id: string): Promise<void> {

        const orderData: OperationResponseType | null = await this.getIncomesExpenses(id);
        if (orderData !== null) {
            this.showInfo(orderData);
            await this.updateCategories(orderData.type, orderData.category ?? '');
        }
    }

    private async updateCategories(type: string, category: string): Promise<void> {
        if (type === 'income') {
            await this.getIncomesCategory(category);
        } else if (type === 'expense') {
            await this.getExpensesCategory(category);
        }
    }

    private async getIncomesExpenses(id: string): Promise<OperationResponseType | null> {
        const result: ResultResponseType<OperationResponseType> | null =
            await HttpUtils.request<OperationResponseType>('/operations/' + id);
        if (result === null) {
            return null;
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return null;
        }
        if (result.error || result.response === null || result.response === undefined) {
            alert('Возникла ошибка при запросе Доходов и расходов!');
            return null;
        }

        this.incomesExpensesOriginalData = result.response;
        return result.response;
    }


    private async getIncomesCategory(currentCategoryId: string): Promise<void> {

        const result: ResultResponseType<CategoryResponseType[]> | null =
            await HttpUtils.request<CategoryResponseType[]>('/categories/income');

        if (result === null) {
            return;
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Доходов!');
        }

        this.categorySelect(result.response, currentCategoryId);
    }


    private async getExpensesCategory(currentCategoryId: string): Promise<void> {

        const result: ResultResponseType<CategoryResponseType[]> | null =
            await HttpUtils.request<CategoryResponseType[]>('/categories/expense');

        if (result === null) {
            return;
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Расходов!');
        }

        this.categorySelect(result.response, currentCategoryId);
    }

    private categorySelect(categories: CategoryResponseType[], currentCategoryId: string): void {
        if (this.categorySelectElement === null) {
            return;
        }
        this.categorySelectElement.innerHTML = '';

        categories.forEach((category: CategoryResponseType) => {
            const option: HTMLOptionElement = document.createElement('option');
            option.value = String(category.id);
            option.innerText = category.title;
            if (currentCategoryId === category.title) {
                option.selected = true;
            }
            if (this.categorySelectElement) {
                this.categorySelectElement.appendChild(option);
            }
        });
    }

    private showInfo(info: OperationResponseType): void {

        if (this.typeSelectElement !== null) {
            this.typeSelectElement.value = info.type;
        }
        if (this.amountInputElement !== null) {
            this.amountInputElement.value = String(info.amount);
        }
        if (this.dateInputElement !== null) {
            this.dateInputElement.value = info.date;
        }
        if (this.commentInputElement !== null) {
            this.commentInputElement.value = info.comment;
        }
    }

    validateForm(): boolean {
        let isValid: boolean = true;

        if (this.amountInputElement !== null && this.amountInputErrorElement !== null) {
            if (this.amountInputElement.value !== '') {
                this.amountInputElement.classList.remove('is-invalid');
                this.amountInputErrorElement.style.display = 'none';
            } else {
                this.amountInputElement.classList.add('is-invalid');
                this.amountInputErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }

        if (this.dateInputElement !== null && this.dateInputErrorElement !== null) {
            if (this.dateInputElement.value !== '') {
                this.dateInputElement.classList.remove('is-invalid');
                this.dateInputErrorElement.style.display = 'none';
            } else {
                this.dateInputElement.classList.add('is-invalid');
                this.dateInputErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }

        if (this.commentInputElement !== null && this.commentInputErrorElement !== null) {
            if (this.commentInputElement.value !== '') {
                this.commentInputElement.classList.remove('is-invalid');
                this.commentInputErrorElement.style.display = 'none';
            } else {
                this.commentInputElement.classList.add('is-invalid');
                this.commentInputErrorElement.style.display = 'flex';
                isValid = false;
            }
        } else {
            isValid = false;
        }
        return isValid;
    }

    private async updateIncomesExpenses(e: MouseEvent): Promise<void> {
        e.preventDefault();

        if (this.validateForm()) {
            if (this.typeSelectElement === null || this.categorySelectElement === null ||
                this.amountInputElement === null || this.dateInputElement === null ||
                this.commentInputElement === null || this.incomesExpensesOriginalData === null) {
                return;
            }
            const changedData: {
                type?: string;
                category_id?: number;
                amount?: number;
                date?: string;
                comment?: string;
            } = {};

            console.log(changedData)
            if (this.typeSelectElement.value !== this.incomesExpensesOriginalData.type ||
                this.typeSelectElement.value === this.incomesExpensesOriginalData.type) {
                changedData.type = this.typeSelectElement.value;
            }
            if (Number(this.categorySelectElement.value) !== this.incomesExpensesOriginalData.category_id ||
                Number(this.categorySelectElement.value) === this.incomesExpensesOriginalData.category_id) {
                changedData.category_id = Number(this.categorySelectElement.value);
            }
            if (Number(this.amountInputElement.value) !== Number(this.incomesExpensesOriginalData.amount) ||
                Number(this.amountInputElement.value) === Number(this.incomesExpensesOriginalData.amount)) {
                changedData.amount = parseInt(this.amountInputElement.value);
            }
            if (this.dateInputElement.value !== this.incomesExpensesOriginalData.date ||
                this.dateInputElement.value === this.incomesExpensesOriginalData.date) {
                changedData.date = this.dateInputElement.value;
            }
            if (this.commentInputElement.value !== this.incomesExpensesOriginalData.comment ||
                this.commentInputElement.value === this.incomesExpensesOriginalData.comment) {
                changedData.comment = this.commentInputElement.value;
            }
            if (Object.keys(changedData).length > 0) {
                const opId: number | undefined = this.incomesExpensesOriginalData.id;
                if (opId === undefined) {
                    return;
                }
                const url: string = '/operations/' + String(opId);

                const result: ResultResponseType<OperationResponseType> | null =
                    await HttpUtils.request<OperationResponseType>(url, 'PUT', true, changedData);

                if (result === null) {
                    return alert('Возникла ошибка при редактировании данных Дохода и Расхода');
                }
                if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
                    this.openNewRoute(result.redirect);
                    return;
                }
                if (result.error || result.response === null || result.response === undefined) {
                    return alert('Возникла ошибка при редактировании данных Дохода и Расхода');
                }
                this.openNewRoute('/income-expenses/income-expenses');
            }
        }
    }
}

