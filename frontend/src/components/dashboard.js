import {Chart} from "chart.js/auto";
import {AuthUtils} from "../utils/auth-utils";

export * from "./layout.js";

export class Dashboard {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
        console.log('dash');
        this.startChart();
    }

    startChart() {
        const ctx = document.getElementById("chart-income");
        const ctx2 = document.getElementById('chart-expenses');

        const pieLabels = ['Red', 'Orange', 'Yellow', 'Green', 'Blue'];

        const pieData = [23, 30, 18, 16, 18];
        const pieData2 = [12, 18, 29, 25, 21];

        const pieColors = ["#DC3545", "#FD7E14", "#FFC107", "#20C997", "#0D6EFD"];

        const pieChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: pieLabels,
                datasets: [
                    {
                        data: pieData,
                        backgroundColor: pieColors
                    }
                ]
            }
        });

        const pieChart2 = new Chart(ctx2, {
            type: 'pie',
            data: {
                labels: pieLabels,
                datasets: [
                    {
                        data: pieData2,
                        backgroundColor: pieColors
                    }
                ]
            }
        });

    }

}