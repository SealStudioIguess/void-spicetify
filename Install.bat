@echo off
where spicetify >nul 2>nul || (echo Spicetify is not installed. Get it at https://spicetify.app then run this again. & pause & exit /b 1)
if not exist "%~dp0user.css" (echo Extract the zip first, then run Install.bat from the extracted folder. & pause & exit /b 1)
set "DEST=%APPDATA%\spicetify\Themes\Void"
if not exist "%DEST%" mkdir "%DEST%"
copy /y "%~dp0user.css" "%DEST%\" >nul || goto fail
copy /y "%~dp0color.ini" "%DEST%\" >nul || goto fail
copy /y "%~dp0theme.js" "%DEST%\" >nul || goto fail
call spicetify config current_theme Void color_scheme void inject_css 1 replace_colors 1 inject_theme_js 1 || goto fail
call spicetify backup apply || call spicetify apply || goto fail
echo Done! Void is installed.
pause
exit /b 0
:fail
echo Something failed. Copy the text above and send it to Claude.
pause
exit /b 1
