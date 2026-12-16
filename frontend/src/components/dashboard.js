export * from "./layout.js";
import Chart from "chart.js/auto";
import {HttpUtils} from "../utils/http-utils";

let incomeChart;
let expensesChart;


function createCharts(incomeData, incomeLabels, expenseData, expenseLabels) {
    const myIncome = document.getElementById('chart-income');
    const myExpenses = document.getElementById('chart-expenses');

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
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;
        console.log('dash');


        this.filterButtons = document.querySelectorAll('.income-expenses-tabs .nav-link');
        this.startDateInputElement = document.getElementById('dateFrom');
        this.endDateInputElement = document.getElementById('dateTo');
        this.intervalErrorElement = document.getElementById('tabs-interval-error');

        this.handleFilterButtonClick();

        this.handleDateInputs();

        this.getOperationsDay().then();
    }


    handleFilterButtonClick() {
        this.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleFilterButton(e);
            });
        });
    }


    handleDateInputs() {
        [this.startDateInputElement, this.endDateInputElement].forEach(input => {
            input.addEventListener('change', () => {
                if (this.startDateInputElement.value && this.endDateInputElement.value) {
                    this.intervalErrorElement.classList.add('d-none');

                    // активация фильтра "интервал"
                    const intervalButton = document.querySelector(
                        '.income-expenses-tabs .nav-link[data-bs-target="#interval"]'
                    );
                    if (intervalButton) {
                        this.activateButton(intervalButton);
                    }

                    this.getOperationsByInterval().then();
                } else {
                    this.intervalErrorElement.classList.remove('d-none');
                }
            });
        });
    }


    // подсветить одну кнопку, снять подсветку с остальных
    activateButton(activeButton) {
        this.filterButtons.forEach(btn => {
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
    handleFilterButton(e) {
        const button = e.currentTarget;
        this.activateButton(button);

        this.intervalErrorElement.classList.add('d-none');

        //по data-bs-target фильтра (#today, #week и тд) определяется, какой фильтр выбран, и вызывается нужная функция
        const filterType = button.dataset.bsTarget.replace('#', '');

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


    async getOperationsDay() {
        const result = await HttpUtils.request('/operations?period=day')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на этот день!');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    async getOperationsWeek() {
        const result = await HttpUtils.request('/operations?period=week')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на эту неделю!');
        }
        let operations = result.response;
        this.updateCharts(operations);


    }

    async getOperationsMonth() {
        const result = await HttpUtils.request('/operations?period=month')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на этот месяц!');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    async getOperationsYear() {
        const result = await HttpUtils.request('/operations?period=year')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на этот год!');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    async getOperationsAll() {
        const result = await HttpUtils.request('/operations?period=all')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций за весь период!');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }

    async getOperationsByInterval() {
        if (!this.startDateInputElement.value || !this.endDateInputElement.value) {
            this.intervalErrorElement.style.display = 'flex';
            return;
        }
        this.intervalErrorElement.style.display = 'none';

        const result = await HttpUtils.request(`/operations?period=interval&dateFrom=${this.startDateInputElement.value}&dateTo=${this.endDateInputElement.value}`);
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций!');
        }
        let operations = result.response;
        this.updateCharts(operations);
    }


    //ф-ция для обновления графиков на основе данных операций
    updateCharts(operations) {
        const groupedIncome = this.groupByCategory(operations.filter(op => op.type === 'income'));
        const groupedExpenses = this.groupByCategory(operations.filter(op => op.type === 'expense'));

        const incomeData = Object.values(groupedIncome);
        const incomeLabels = Object.keys(groupedIncome);
        const expenseData = Object.values(groupedExpenses);
        const expenseLabels = Object.keys(groupedExpenses);

        createCharts(incomeData, incomeLabels, expenseData, expenseLabels);
    }


    // ф-ция группирует операции по категориям и складывает суммы
    groupByCategory(operations) {
        const grouped = {};

        for (const op of operations) {
            const category = op.category || 'Без категории';
            if (!grouped[category]) {
                grouped[category] = 0;
            }
            grouped[category] += Number(op.amount);
        }
        return grouped;
    }
}
