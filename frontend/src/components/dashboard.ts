import {AuthUtils} from "../utils/auth-utils";

export * from "./layout";
import Chart from "chart.js/auto";
import {HttpUtils} from "../utils/http-utils";
import {OperationResponseType} from "../types/operation-response.type";
import {ResultResponseType} from "../types/result-response.type";

let incomeChart: Chart | null = null;
let expensesChart: Chart | null = null;

function createCharts(incomeData: number[], incomeLabels: string[], expenseData: number[], expenseLabels: string[]): void {
    const myIncome = document.getElementById('chart-income') as HTMLCanvasElement | null;
    const myExpenses = document.getElementById('chart-expenses') as HTMLCanvasElement | null;

    if (!myIncome || !myExpenses) {
        return;
    }

    if (incomeChart) {
        incomeChart.destroy();
    }
    if (expensesChart) {
        expensesChart.destroy();
    }

    incomeChart = new Chart(myIncome, {
        type: 'pie',
        data: {
            labels: incomeLabels,
            datasets: [{
                label: 'Доходы',
                data: incomeData,
                borderWidth: 1,
                backgroundColor: ["#0D6EFD", "#20C997", "#DC3545", "#FD7E14", "#FFC107"],
            }]
        }
    });

    expensesChart = new Chart(myExpenses, {
        type: 'pie',
        data: {
            labels: expenseLabels,
            datasets: [{
                label: 'Расходы',
                data: expenseData,
                borderWidth: 1,
                backgroundColor: ["#0D6EFD", "#20C997", "#DC3545", "#FD7E14", "#FFC107"],
            }]
        }
    });
}


export class Dashboard {
    public openNewRoute: (route: string) => void;
    private filterButtons: NodeListOf<HTMLAnchorElement>;
    readonly startDateInputElement: HTMLInputElement | null;
    readonly endDateInputElement: HTMLInputElement | null;
    readonly intervalErrorElement: HTMLElement | null;


    constructor(openNewRoute: (route: string) => void) {
        this.openNewRoute = openNewRoute;

        console.log('dash');


        this.filterButtons = document.querySelectorAll('.income-expenses-tabs .nav-link');
        this.startDateInputElement = document.getElementById('dateFrom') as HTMLInputElement | null;
        this.endDateInputElement = document.getElementById('dateTo') as HTMLInputElement | null;
        this.intervalErrorElement = document.getElementById('tabs-interval-error');

        const hasAccess: boolean = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) === null && AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) === undefined;
        const hasRefresh: boolean = AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) === null && AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) === undefined;
        if (hasAccess || hasRefresh) {
            this.openNewRoute('/login');
            AuthUtils.removeAuthInfo();
            return;
        }
        this.handleFilterButtonClick();

        this.handleDateInputs();

        if (hasAccess || hasRefresh ) {
            this.getOperationsDay().then();
        }

    }


    handleFilterButtonClick(): void {
        this.filterButtons.forEach((button: HTMLAnchorElement) => {
            button.addEventListener('click', (e: MouseEvent) => {
                this.handleFilterButton(e);
            });
        });
    }


    handleDateInputs(): void {
        const inputs: Array<HTMLInputElement | null> = [this.startDateInputElement, this.endDateInputElement];
        inputs.forEach((input: HTMLInputElement | null) => {
            if (input === null) {
                return;
            }
            input.addEventListener('change', () => {
                if (this.startDateInputElement && this.startDateInputElement.value && this.endDateInputElement && this.endDateInputElement.value && this.intervalErrorElement) {
                    this.intervalErrorElement.classList.add('d-none');

                    // активация фильтра "интервал"
                    const intervalButton: HTMLAnchorElement | null = document.querySelector(
                        '.income-expenses-tabs .nav-link[data-bs-target="#interval"]'
                    );
                    if (intervalButton) {
                        this.activateButton(intervalButton);
                    }

                    this.getOperationsByInterval().then();
                } else if (this.intervalErrorElement) {
                    this.intervalErrorElement.classList.remove('d-none');
                }
            });
        });
    }


    // подсветить одну кнопку, снять подсветку с остальных
    activateButton(activeButton: HTMLAnchorElement): void {
        this.filterButtons.forEach((btn: HTMLAnchorElement) => {
            btn.classList.remove('active');
            btn.style.background = '#ffffff';
            btn.style.border = '1px solid #6c757d';
            btn.style.color = '#6c757d';
        });

        if (activeButton) {
            activeButton.classList.add('active');
            activeButton.style.background = '#6c757d';
            activeButton.style.color = '#ffffff';
        }
    }


    // клик по кнопке фильтра
    handleFilterButton(e: MouseEvent): void {
        const button: HTMLAnchorElement | null = e.currentTarget as HTMLAnchorElement | null;
        if (button === null) {
            return;
        }
        this.activateButton(button);

        if (this.intervalErrorElement !== null) {
            this.intervalErrorElement.classList.add('d-none');
        }

        //по data-bs-target фильтра (#today, #week и тд) определяется, какой фильтр выбран, и вызывается нужная функция
        const target: string | undefined = button.dataset.bsTarget;
        const filterType: string = target !== undefined ? target.replace('#', '') : '';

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

    private async requestOperations<T>(url: string): Promise<T | null> {
        const result: ResultResponseType<T> | null = await HttpUtils.request(url);
        if (result !== null && result.redirect !== undefined && result.redirect !== null) {
            this.openNewRoute(result.redirect);
            return null;
        }
        if (result === null || result.error || result.response === null || result.response === undefined) {
            return null;
        }
        return result.response;
    }


    async getOperationsDay(): Promise<void> {
        const operations: OperationResponseType[] | null = await this.requestOperations<OperationResponseType[]>('/operations?period=day');
        if (operations !== null) {
            this.updateCharts(operations);
        } else {
             alert('Возникла ошибка при запросе Операций на этот день!');
            return
        }

    }

    async getOperationsWeek(): Promise<void> {
        const operations: OperationResponseType[] | null = await this.requestOperations<OperationResponseType[]>('/operations?period=week');
        if (operations !== null) {
            this.updateCharts(operations);
        } else {
            return alert('Возникла ошибка при запросе Операций на эту неделю!');
        }

    }

    async getOperationsMonth(): Promise<void> {
        const operations: OperationResponseType[] | null = await this.requestOperations<OperationResponseType[]>('/operations?period=month');
        if (operations !== null) {
            this.updateCharts(operations);
        } else {
            return alert('Возникла ошибка при запросе Операций на этот месяц!');
        }

    }

    async getOperationsYear(): Promise<void> {
        const operations: OperationResponseType[] | null = await this.requestOperations<OperationResponseType[]>('/operations?period=year');
        if (operations !== null) {
            this.updateCharts(operations);
        } else {
            return alert('Возникла ошибка при запросе Операций на этот год!');
        }

    }

    async getOperationsAll(): Promise<void> {
        const operations: OperationResponseType[] | null = await this.requestOperations<OperationResponseType[]>('/operations?period=all');
        if (operations !== null) {
            this.updateCharts(operations);
        } else {
            return alert('Возникла ошибка при запросе Операций за весь период!');
        }

    }


    async getOperationsByInterval(): Promise<void> {
        if (this.startDateInputElement === null || this.endDateInputElement === null || !this.startDateInputElement.value || !this.endDateInputElement.value) {
            if (this.intervalErrorElement !== null) {
                this.intervalErrorElement.style.display = 'flex';
            }
            return
        }
        if (this.intervalErrorElement !== null) {
            this.intervalErrorElement.style.display = 'none';
        }


        const url: string = `/operations?period=interval&dateFrom=${this.startDateInputElement.value}` + `&dateTo=${this.endDateInputElement.value}`;
        const operations: OperationResponseType[] | null = await this.requestOperations<OperationResponseType[]>(url);
        if (operations !== null) {
            this.updateCharts(operations)
        } else {
            alert('Возникла ошибка при запросе Операций!');
        }
    }


    //ф-ция для обновления графиков на основе данных операций
    updateCharts(operations: OperationResponseType[]):void {
        const incomeOps: OperationResponseType[] = operations.filter((op: OperationResponseType) => op.type === 'income');
        const expenseOps: OperationResponseType[] = operations.filter((op: OperationResponseType) => op.type === 'expense');

        const groupedIncome: Record<string, number> = this.groupByCategory(incomeOps);
        const groupedExpenses: Record<string, number> = this.groupByCategory(expenseOps);

        const incomeData:number[] = Object.values(groupedIncome);
        const incomeLabels:string[] = Object.keys(groupedIncome);
        const expenseData:number[] = Object.values(groupedExpenses);
        const expenseLabels:string[] = Object.keys(groupedExpenses);

        createCharts(incomeData, incomeLabels, expenseData, expenseLabels);
    }


    // ф-ция группирует операции по категориям и складывает суммы
    groupByCategory(operations:OperationResponseType[]) {
        const grouped: Record <string, number> = {};

        for (const op of operations) {
            const category = op.category || 'Без категории';
            if (grouped[category] === undefined){
                grouped[category] = 0;
            }
            grouped[category] += Number(op.amount);
        }
        return grouped;
    }
}


