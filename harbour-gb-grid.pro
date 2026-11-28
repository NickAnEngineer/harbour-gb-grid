# NOTICE:
#
# Application name defined in TARGET has a corresponding QML filename.
# If name defined in TARGET is changed, the following needs to be done
# to match new name:
#   - corresponding QML filename must be changed
#   - desktop icon filename must be changed
#   - desktop filename must be changed
#   - icon definition filename in desktop file must be changed
#   - translation filenames have to be changed

# The name of your application
TARGET = harbour-gb-grid

CONFIG += sailfishapp_qml

DISTFILES += qml/harbour-gb-grid.qml \
    icons/108x108/harbour-gb-grid.png \
    icons/128x128/harbour-gb-grid.png \
    icons/172x172/harbour-gb-grid.png \
    icons/86x86/harbour-gb-grid.png \
    icons/86x86/harbour-gb-grid.svg \
    qml/cover/CoverPage.qml \
    qml/gridData.js \
    qml/listModelHelpers.js \
    qml/pages/GenerationPage.qml \
    qml/pages/IntensityForecastPage.qml \
    rpm/harbour-gb-grid.changes.in \
    rpm/harbour-gb-grid.changes.run.in \
    rpm/harbour-gb-grid.spec \
    translations/*.ts \
    harbour-gb-grid.desktop

SAILFISHAPP_ICONS = 86x86 108x108 128x128 172x172

# to disable building translations every time, comment out the
# following CONFIG line
#CONFIG += sailfishapp_i18n

# German translation is enabled as an example. If you aren't
# planning to localize your app, remember to comment out the
# following TRANSLATIONS line. And also do not forget to
# modify the localized app name in the the .desktop file.
#TRANSLATIONS += translations/harbour-gb-grid-de.ts
