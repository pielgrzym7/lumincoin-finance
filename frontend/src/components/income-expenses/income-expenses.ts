import {HttpUtils} from "../../utils/http-utils";
import {CommonUtils} from "../../utils/common-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {OperationResponseType} from "../../types/operation-response.type";
// import bootstrap from "bootstrap";
declare const bootstrap: any;
import {DefaultResponseType} from "../../types/default-response.type";
import {BalanceResponseType} from "../../types/balance-response.type";

export class IncomeExpenses {
    public openNewRoute: (route: string) => void;


    private filterButtonsElement: NodeListOf<HTMLAnchorElement> | null = document.querySelectorAll('.income-expenses-tabs .nav-link');
    private operationsElement: HTMLElement | null = <HTMLElement>document.getElementById('tbody-filter-table');
    private startDateInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('dateFrom');
    private endDateInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('dateTo');
    private intervalErrorElement: HTMLElement | null = <HTMLElement>document.getElementById('tabs-interval-error');
    private modalContainer: HTMLElement | null = <HTMLElement>document.getElementById('staticBackdrop');
    private confirmDeleteButton: HTMLElement | null = <HTMLElement>document.getElementById('delete-button');
    private balance: HTMLElement | null = <HTMLElement>document.getElementById('dashboard-balance-p');
    private readonly createIncomeButton: HTMLElement | null = null;
    private readonly createExpenseButton: HTMLElement | null = null;

    constructor(openNewRoute: (route: string) => void) {
        console.log('income-expenses')
        this.openNewRoute = openNewRoute;

        if (this.operationsElement === null || this.startDateInputElement === null ||
            this.endDateInputElement === null || this.balance === null) {
            return;
        }
        this.getOperationsDay().then();
        // для фильтрации по выбору дат в календаре
        const dateInputs: Array<HTMLInputElement | null> = [this.startDateInputElement, this.endDateInputElement];
        dateInputs.forEach((el: HTMLInputElement | null) => {
            if (el === null) {
                return;
            }
            el.addEventListener('change', () => {
                this.handleIntervalChange();
            });
            el.addEventListener('keydown', (e: KeyboardEvent) => {
                if (e.key === 'Enter') {
                    this.handleIntervalChange();
                }
            });
        });

        if (this.filterButtonsElement !== null) {
            this.filterButtonsElement.forEach((button: HTMLAnchorElement) => {
                button.addEventListener('click', (e: MouseEvent) => {
                    this.handleFilterButtonClick(e);
                });
            });
        }

        this.operationsElement.addEventListener('click', (e: MouseEvent) => {
            const targetElement: HTMLElement | null = e.target as HTMLElement | null;

            const editIcon: HTMLElement | null =
                targetElement !== null ? targetElement.closest('.table-icon-edit') : null;
            if (editIcon !== null) {
                const id: string | undefined = editIcon.dataset.id;
                if (id !== undefined && id !== '') {
                    this.openNewRoute('/income-expenses/edit-income-expenses?id=' + id);
                }
                return;
            }

            //иконки: удалить/редактировать
            const deleteIcon: HTMLElement | null =
                targetElement !== null ? targetElement.closest('.table-icon-delete') : null;
            if (deleteIcon !== null) {
                const id: string | undefined = deleteIcon.dataset.id;
                if (id !== undefined && id !== '') {
                    this.openDeleteModal(id);
                }
            }
        });
        this.createIncomeButton = document.getElementById('create-income');
        if (this.createIncomeButton !== null) {
            this.createIncomeButton.addEventListener('click', () => {
                this.openNewRoute('/income-expenses/create-income-expenses?type=income');
            });
        }
        this.createExpenseButton = document.getElementById('create-expense');
        if (this.createExpenseButton !== null) {
            this.createExpenseButton.addEventListener('click', () => {
                this.openNewRoute('/income-expenses/create-income-expenses?type=expense');

            });
        }
    }

    //1. ФИЛЬТР
    //переключение фильтра
    handleFilterButtonClick(e: MouseEvent): void {
        if (this.filterButtonsElement !== null) {
            this.filterButtonsElement.forEach((button: HTMLAnchorElement) => {
                button.classList.remove('active');
                button.style.background = '#ffffff';
                button.style.border = '1px solid #6c757d';
                button.style.color = '#6c757d';

                if (this.intervalErrorElement !== null) {
                    this.intervalErrorElement.style.display = 'none';
                }
            });
        }

        const currentButton: HTMLAnchorElement | null = e.currentTarget as HTMLAnchorElement | null;
        if (currentButton === null) {
            return;
        }

        currentButton.classList.add('active');
        currentButton.style.background = '#6c757d';
        currentButton.style.color = '#ffffff';

        this.clearOperations(); //очищение данных таблицы послп нажатия на др кнопку фильтра


        const targetAttr: string | undefined = currentButton.dataset.bsTarget;
        const filterType: string = targetAttr !== undefined ? targetAttr.replace('#', '') : '';

        //по data-bs-target фильтра (#today, #week и тд) определяется, какой фильтр выбран, и вызывается нужная функция
        switch (filterType) {
            case 'today':
                this.getOperationsDay().then();
                break;
            case 'week':
                this.getOperationsWeek().then();
                break;
            case 'month':
                this.getOperationsMonth().then();
                break;
            case 'year':
                this.getOperationsYear().then();
                break;
            case 'all':
                this.getOperationsAll().then();
                break;
            case 'interval':
                this.getOperationsByInterval().then();
                break;
            default:
                break;
        }
    }

    // ф-ция очищения стр после нажатия на следующую кнопку фильтра
    private clearOperations(): void {
        if (this.operationsElement !== null) {
            this.operationsElement.innerHTML = '';
        }
    }

    private async getOperationsDay(): Promise<void> {
        const result: ResultResponseType<OperationResponseType[]> | null = await HttpUtils.request<OperationResponseType[]>('/operations?period=day')


        if (result === null) {
            alert('1111Возникла ошибка при запросе Операций на этот день!');
            return
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Операций на этот день!');
        }
        this.showRecords(result.response);
    }

    private async getOperationsWeek(): Promise<void> {
        const result: ResultResponseType<OperationResponseType[]> | null =
            await HttpUtils.request<OperationResponseType[]>('/operations?period=week');
        if (result === null) {
            return alert('Возникла ошибка при запросе Операций на эту неделю!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Операций на эту неделю!');
        }
        this.showRecords(result.response);
    }

    private async getOperationsMonth(): Promise<void> {
        const result: ResultResponseType<OperationResponseType[]> | null =
            await HttpUtils.request<OperationResponseType[]>('/operations?period=month');
        if (result === null) {
            return alert('Возникла ошибка при запросе Операций на этот месяц!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Операций на этот месяц!');
        }
        this.showRecords(result.response);
    }

    private async getOperationsYear(): Promise<void> {
        const result: ResultResponseType<OperationResponseType[]> | null =
            await HttpUtils.request<OperationResponseType[]>('/operations?period=year');
        if (result === null) {
            return alert('Возникла ошибка при запросе Операций на этот год!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Операций на этот год!');
        }
        this.showRecords(result.response);
    }

    private async getOperationsAll(): Promise<void> {
        const result: ResultResponseType<OperationResponseType[]> | null =
            await HttpUtils.request<OperationResponseType[]>('/operations?period=all');
        if (result === null) {
            return alert('Возникла ошибка при запросе Операций за весь период!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Операций за весь период!');
        }
        this.showRecords(result.response);
    }

    private async getOperationsByInterval(): Promise<void> {
        if (this.startDateInputElement === null || this.endDateInputElement === null ||
            this.startDateInputElement.value === '' || this.endDateInputElement.value === '') {
            if (this.intervalErrorElement !== null) {
                this.intervalErrorElement.style.display = 'flex';
            }
            return;
        }

        if (this.intervalErrorElement !== null) {
            this.intervalErrorElement.style.display = 'none';
        }

        const url: string = '/operations?period=interval&dateFrom=' + this.startDateInputElement.value +
            '&dateTo=' + this.endDateInputElement.value;

        const result: ResultResponseType<OperationResponseType[]> | null = await HttpUtils.request<OperationResponseType[]>(url);
        if (result === null) {
            return alert('Возникла ошибка при запросе Операций!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Операций!');
        }
        this.showRecords(result.response);
    }


    //2. ТАБЛИЦА
    private showRecords(operations: OperationResponseType[]): void {
        if (this.operationsElement === null) {
            return;
        }

        operations.forEach((operation: OperationResponseType, index: number) => {
            const trElement: HTMLTableRowElement = document.createElement('tr');

            const cellIndex: HTMLTableCellElement = trElement.insertCell();
            cellIndex.innerText = String(index + 1);

            const cellType: HTMLTableCellElement = trElement.insertCell();
            cellType.innerHTML = CommonUtils.operationsType(operation.type);

            const cellCategory: HTMLTableCellElement = trElement.insertCell();
            cellCategory.innerText = operation.category !== undefined ? operation.category : 'Без категории';

            const cellAmount: HTMLTableCellElement = trElement.insertCell();
            cellAmount.innerText = String(operation.amount) + ' $ ';

            const cellDate: HTMLTableCellElement = trElement.insertCell();
            if (operation.date !== undefined && operation.date !== '') {
                cellDate.innerText = new Date(operation.date).toLocaleDateString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                });
            } else {
                cellDate.innerText = '';
            }

            const cellComment: HTMLTableCellElement = trElement.insertCell();
            cellComment.innerText = operation.comment || ' ';

            const cellIcons: HTMLTableCellElement = trElement.insertCell();
            cellIcons.innerHTML =
                '<div class="d-flex table-icons" style="gap: 11px">' +
                '<i class="fa-solid fa-trash table-icon-delete" data-id="' + String(operation.id) + '" style="cursor:pointer"></i>' +
                '<i class="fa-solid fa-edit table-icon-edit" data-id="' + String(operation.id) + '" style="cursor:pointer"></i>' +
                '</div>';

            if (this.operationsElement) {
                this.operationsElement.appendChild(trElement);
            }
        });

    }


    private openDeleteModal(id: string): void {
        if (this.modalContainer === null || this.confirmDeleteButton === null) {
            return;
        }
        const modal: any = new bootstrap.Modal(this.modalContainer);
        modal.show();

        this.confirmDeleteButton.onclick = async () => {
            const result: ResultResponseType<DefaultResponseType> | null =
                await HttpUtils.request<DefaultResponseType>('/operations/' + id, 'DELETE');

            if (result === null) {
                return alert('Возникла ошибка при удалении Операций!');
            }
            if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
                this.openNewRoute(result.redirect);
                return;
            }
            if (result.error || result.response === null || result.response === undefined) {
                return alert('Возникла ошибка при удалении Операций!');
            }

            modal.hide();

            const activeBtn: Element | null = document.querySelector('.income-expenses-tabs .nav-link.active');
            if (activeBtn !== null) {
                (activeBtn as HTMLElement).click();
            }
            this.getBalance().then();
        };
    };


    private handleIntervalChange(): void {
        if (this.startDateInputElement !== null && this.endDateInputElement !== null &&
            this.startDateInputElement.value !== '' && this.endDateInputElement.value !== '') {

            if (this.intervalErrorElement !== null) {
                this.intervalErrorElement.style.display = 'none';
            }

            // активация вкладки «интервал»
            const intervalTab: Element | null =
                document.querySelector('.income-expenses-tabs .nav-link[data-bs-target="#interval"]');
            if (intervalTab !== null) {
                if (this.filterButtonsElement !== null) {
                    this.filterButtonsElement.forEach((button: HTMLAnchorElement) => {
                        button.classList.remove('active');
                        button.style.background = '#ffffff';
                        button.style.border = '1px solid #6c757d';
                        button.style.color = '#6c757d';
                    });
                }
                const tabEl: HTMLElement = intervalTab as HTMLElement;
                tabEl.classList.add('active');
                tabEl.style.background = '#6c757d';
                tabEl.style.color = '#ffffff';
            }

            this.clearOperations();
            this.getOperationsByInterval().then();

        } else {
            if (this.intervalErrorElement !== null) {
                this.intervalErrorElement.style.display = 'flex';
            }
        }
    }


    private async getBalance(): Promise<void> {
        const resultBalance: ResultResponseType<BalanceResponseType> | null = await HttpUtils.request('/balance');
        console.log(resultBalance);

        if (resultBalance === null) {
            if (this.balance !== null) {
                this.balance.innerText = 'Неизвестно';
            }
            alert('Ошибка при получении баланса. Обратитесь в поддержку!');
            return;
        }

        if (resultBalance.error || resultBalance.response === null || resultBalance.response === undefined) {
            if (this.balance !== null) {
                this.balance.innerText = 'Неизвестно';
            }
            alert('Ошибка при получении баланса. Обратитесь в поддержку!');
            return;
        }
        if (this.balance !== null) {
            this.balance.innerText = String(resultBalance.response.balance) + ' $ ';
        }
    }

}



