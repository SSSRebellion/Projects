package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.dto.ResumenFinancieroDTO;
import com.colombiarepas.arepas.service.FinancialReportService;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Controlador para generar reportes financieros en Excel
 */
@Controller
@RequestMapping("/admin/reportes-financieros")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class FinancialReportController {

    private final FinancialReportService financialReportService;

    /**
     * Genera reporte financiero en Excel
     */
    @GetMapping("/excel")
    public ResponseEntity<byte[]> generarReporteExcel(
            @RequestParam(required = false) String periodo,
            @RequestParam(required = false) String fecha,
            @RequestParam(required = false) Integer año,
            @RequestParam(required = false) Integer mes) throws IOException {

        ResumenFinancieroDTO resumen;

        // Determinar qué tipo de reporte generar
        if (periodo == null || periodo.isEmpty() || periodo.equals("todo")) {
            resumen = financialReportService.generarReporteTodo();
        } else {
            switch (periodo.toLowerCase()) {
                case "dia":
                    if (fecha != null) {
                        LocalDateTime fechaDia = LocalDateTime.parse(fecha + "T00:00:00");
                        resumen = financialReportService.generarReporteDia(fechaDia);
                    } else {
                        resumen = financialReportService.generarReporteDia(LocalDateTime.now());
                    }
                    break;
                case "semana":
                    if (fecha != null) {
                        LocalDateTime fechaSemana = LocalDateTime.parse(fecha + "T00:00:00");
                        resumen = financialReportService.generarReporteSemana(fechaSemana);
                    } else {
                        resumen = financialReportService.generarReporteSemana(LocalDateTime.now());
                    }
                    break;
                case "mes":
                    if (año != null && mes != null) {
                        resumen = financialReportService.generarReporteMes(año, mes);
                    } else {
                        LocalDateTime ahora = LocalDateTime.now();
                        resumen = financialReportService.generarReporteMes(ahora.getYear(), ahora.getMonthValue());
                    }
                    break;
                case "año":
                    if (año != null) {
                        resumen = financialReportService.generarReporteAño(año);
                    } else {
                        resumen = financialReportService.generarReporteAño(LocalDateTime.now().getYear());
                    }
                    break;
                default:
                    resumen = financialReportService.generarReporteTodo();
                    break;
            }
        }

        // Generar Excel
        byte[] excelBytes = generarExcel(resumen);

        // Configurar headers para descarga
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        String nombreArchivo = "Reporte_Financiero_" + resumen.getPeriodo().replace(" ", "_") + "_" +
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".xlsx";
        headers.setContentDispositionFormData("attachment", nombreArchivo);

        return ResponseEntity.ok()
                .headers(headers)
                .body(excelBytes);
    }

    /**
     * Genera el archivo Excel con el reporte financiero
     */
    private byte[] generarExcel(ResumenFinancieroDTO resumen) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Reporte Financiero");

        // Estilos
        CellStyle headerStyle = workbook.createCellStyle();
        Font headerFont = workbook.createFont();
        headerFont.setBold(true);
        headerFont.setFontHeightInPoints((short) 12);
        headerFont.setColor(IndexedColors.WHITE.getIndex());
        headerStyle.setFont(headerFont);
        headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
        headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        headerStyle.setAlignment(HorizontalAlignment.CENTER);
        headerStyle.setVerticalAlignment(VerticalAlignment.CENTER);
        headerStyle.setBorderBottom(BorderStyle.THIN);
        headerStyle.setBorderTop(BorderStyle.THIN);
        headerStyle.setBorderLeft(BorderStyle.THIN);
        headerStyle.setBorderRight(BorderStyle.THIN);

        CellStyle titleStyle = workbook.createCellStyle();
        Font titleFont = workbook.createFont();
        titleFont.setBold(true);
        titleFont.setFontHeightInPoints((short) 14);
        titleStyle.setFont(titleFont);
        titleStyle.setAlignment(HorizontalAlignment.CENTER);

        CellStyle dataStyle = workbook.createCellStyle();
        dataStyle.setBorderBottom(BorderStyle.THIN);
        dataStyle.setBorderTop(BorderStyle.THIN);
        dataStyle.setBorderLeft(BorderStyle.THIN);
        dataStyle.setBorderRight(BorderStyle.THIN);

        CellStyle numberStyle = workbook.createCellStyle();
        numberStyle.cloneStyleFrom(dataStyle);
        DataFormat format = workbook.createDataFormat();
        numberStyle.setDataFormat(format.getFormat("#,##0"));

        CellStyle currencyStyle = workbook.createCellStyle();
        currencyStyle.cloneStyleFrom(dataStyle);
        currencyStyle.setDataFormat(format.getFormat("$#,##0.00"));

        CellStyle percentStyle = workbook.createCellStyle();
        percentStyle.cloneStyleFrom(dataStyle);
        percentStyle.setDataFormat(format.getFormat("0.00%"));

        CellStyle summaryStyle = workbook.createCellStyle();
        Font summaryFont = workbook.createFont();
        summaryFont.setBold(true);
        summaryFont.setFontHeightInPoints((short) 12);
        summaryStyle.setFont(summaryFont);
        summaryStyle.setFillForegroundColor(IndexedColors.LIGHT_GREEN.getIndex());
        summaryStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        summaryStyle.setBorderBottom(BorderStyle.THIN);
        summaryStyle.setBorderTop(BorderStyle.THIN);
        summaryStyle.setBorderLeft(BorderStyle.THIN);
        summaryStyle.setBorderRight(BorderStyle.THIN);

        int rowNum = 0;

        // Título
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("REPORTE FINANCIERO - COLOMBIAREPAS");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(0, 0, 0, 6));

        Row periodoRow = sheet.createRow(rowNum++);
        Cell periodoCell = periodoRow.createCell(0);
        periodoCell.setCellValue("Periodo: " + resumen.getPeriodo());
        periodoCell.setCellStyle(dataStyle);
        sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(1, 1, 0, 6));

        rowNum++; // Espacio

        // Encabezados de columna
        Row headerRow = sheet.createRow(rowNum++);
        String[] headers = {"Producto", "Cantidad Vendida", "Ingreso Total", "Costo Unitario", 
                           "Costo Total Producción", "Utilidad Total", "Margen (%)"};
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
            cell.setCellStyle(headerStyle);
            sheet.setColumnWidth(i, 6000);
        }
        sheet.setColumnWidth(0, 15000); // Columna de producto más ancha

        // Datos de productos
        for (var producto : resumen.getProductos()) {
            Row row = sheet.createRow(rowNum++);
            
            row.createCell(0).setCellValue(producto.getProductoNombre());
            row.getCell(0).setCellStyle(dataStyle);
            
            Cell cantidadCell = row.createCell(1);
            cantidadCell.setCellValue(producto.getCantidadVendida());
            cantidadCell.setCellStyle(numberStyle);
            
            Cell ingresoCell = row.createCell(2);
            ingresoCell.setCellValue(producto.getIngresoTotal().doubleValue());
            ingresoCell.setCellStyle(currencyStyle);
            
            Cell costoUnitCell = row.createCell(3);
            costoUnitCell.setCellValue(producto.getCostoUnitario().doubleValue());
            costoUnitCell.setCellStyle(currencyStyle);
            
            Cell costoTotalCell = row.createCell(4);
            costoTotalCell.setCellValue(producto.getCostoTotalProduccion().doubleValue());
            costoTotalCell.setCellStyle(currencyStyle);
            
            Cell utilidadCell = row.createCell(5);
            utilidadCell.setCellValue(producto.getUtilidadTotal().doubleValue());
            utilidadCell.setCellStyle(currencyStyle);
            
            Cell margenCell = row.createCell(6);
            margenCell.setCellValue(producto.getMargenPorcentual().doubleValue() / 100.0);
            margenCell.setCellStyle(percentStyle);
        }

        rowNum++; // Espacio

        // Resumen final
        Row resumenTitleRow = sheet.createRow(rowNum++);
        Cell resumenTitleCell = resumenTitleRow.createCell(0);
        resumenTitleCell.setCellValue("RESUMEN FINANCIERO");
        resumenTitleCell.setCellStyle(summaryStyle);
        sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(rowNum - 1, rowNum - 1, 0, 6));

        Row totalVentasRow = sheet.createRow(rowNum++);
        totalVentasRow.createCell(0).setCellValue("Total de Ventas:");
        totalVentasRow.getCell(0).setCellStyle(summaryStyle);
        Cell totalVentasCell = totalVentasRow.createCell(1);
        totalVentasCell.setCellValue(resumen.getTotalVentas().doubleValue());
        totalVentasCell.setCellStyle(currencyStyle);
        sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(rowNum - 1, rowNum - 1, 1, 6));

        Row totalCostosRow = sheet.createRow(rowNum++);
        totalCostosRow.createCell(0).setCellValue("Total de Costos:");
        totalCostosRow.getCell(0).setCellStyle(summaryStyle);
        Cell totalCostosCell = totalCostosRow.createCell(1);
        totalCostosCell.setCellValue(resumen.getTotalCostos().doubleValue());
        totalCostosCell.setCellStyle(currencyStyle);
        sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(rowNum - 1, rowNum - 1, 1, 6));

        Row utilidadNetaRow = sheet.createRow(rowNum++);
        utilidadNetaRow.createCell(0).setCellValue("Utilidad Neta Global:");
        utilidadNetaRow.getCell(0).setCellStyle(summaryStyle);
        Cell utilidadNetaCell = utilidadNetaRow.createCell(1);
        utilidadNetaCell.setCellValue(resumen.getUtilidadNeta().doubleValue());
        utilidadNetaCell.setCellStyle(currencyStyle);
        sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(rowNum - 1, rowNum - 1, 1, 6));

        Row rentabilidadRow = sheet.createRow(rowNum++);
        rentabilidadRow.createCell(0).setCellValue("Rentabilidad Porcentual Global:");
        rentabilidadRow.getCell(0).setCellStyle(summaryStyle);
        Cell rentabilidadCell = rentabilidadRow.createCell(1);
        rentabilidadCell.setCellValue(resumen.getRentabilidadPorcentual().doubleValue() / 100.0);
        rentabilidadCell.setCellStyle(percentStyle);
        sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(rowNum - 1, rowNum - 1, 1, 6));

        // Generar bytes del Excel
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }
}



