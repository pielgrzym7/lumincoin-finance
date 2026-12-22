import config from "../config/config";

export class CommonUtils {
    public static operationsType(type: string): string {
        let typeHtml: string = '';

        switch (type) {
            case config.type.income:
                typeHtml = '<span style="color: green">доход</span>';
                break;
            case config.type.expense:
                typeHtml = '<span style="color: red">расход</span>';
                break;
            default:
                typeHtml = '';
                break;
        }
        return typeHtml;
    }
}