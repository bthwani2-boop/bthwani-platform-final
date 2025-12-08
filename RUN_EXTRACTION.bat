@echo off
REM استخراج بيانات OpenAPI من المصدر الخارجي
REM Run: RUN_EXTRACTION.bat

echo ========================================
echo External OpenAPI Data Extraction
echo استخراج بيانات OpenAPI
echo ========================================
echo.

python extract-now.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Extraction completed successfully!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo Extraction failed!
    echo ========================================
    pause
)
