import QtQuick 2.6
import Sailfish.Silica 1.0
import Nemo.Configuration 1.0
import "../gridData.js" as GridData
import "../listModelHelpers.js" as ListModelHelpers

Page {
    // The effective value will be restricted by ApplicationWindow.allowedOrientations
    allowedOrientations: Orientation.All

    onStatusChanged: {
        if (status === PageStatus.Active && pageStack.depth === 1)
            pageStack.pushAttached("IntensityForecastPage.qml", {})
    }

    ConfigurationValue {
        id: currentSortConfig
        key: "/apps/harbour-gb-grid/currentSort"
        defaultValue: 0
    }

    ConfigurationValue {
        id: autoRefreshConfig
        key: "/apps/harbour-gb-grid/autoRefresh"
        defaultValue: false
        onValueChanged: value === true ? updateTimer.start(
                                             ) : updateTimer.stop()
    }

    Timer {
        id: updateTimer
        interval: 60 * 1000
        repeat: true
        running: false
        onTriggered: {
            console.log("Timer triggered")
            GridData.getData()
        }
    }

    SilicaListView {
        id: generationNow
        anchors.fill: parent
        anchors.bottomMargin: Theme.itemSizeMedium
        model: generationModel
        header: PageHeader {
            title: qsTr("Generation Mix: Now")
        }

        // PullDownMenu and PushUpMenu must be declared in SilicaFlickable, SilicaListView or SilicaGridView
        PullDownMenu {
            MenuItem {
                text: autoRefreshConfig.value ? qsTr("Disable auto refresh") : qsTr(
                                                    "Enable auto refresh")
                onClicked: autoRefreshConfig.value = !autoRefreshConfig.value
            }
            MenuItem {
                text: {
                    if (currentSortConfig.value === 0)
                        return qsTr("Sort by generation")
                    else
                        return qsTr("Sort by fuel type")
                }
                onClicked: {
                    if (currentSortConfig.value === 0)
                        currentSortConfig.value = 1
                    else
                        currentSortConfig.value = 0
                    GridData.sortGenerationModel(currentSortConfig.value)
                }
            }
            MenuItem {
                text: qsTr("Refresh")
                onClicked: GridData.getData()
                visible: !updateTimer.running
            }
        }

        delegate: BackgroundItem {
            id: delegate

            Item {
                anchors.fill: parent
                Label {
                    id: nameLabel
                    anchors.left: parent.left
                    anchors.leftMargin: Theme.horizontalPageMargin
                    anchors.verticalCenter: parent.verticalCenter
                    text: name
                    color: Theme.highlightColor
                    font.pixelSize: Theme.fontSizeLarge
                }

                Label {
                    anchors.left: nameLabel.right
                    anchors.leftMargin: Theme.horizontalPageMargin / 4
                    anchors.baseline: nameLabel.baseline
                    text: secondaryName
                    color: Theme.highlightColor
                    font.pixelSize: Theme.fontSizeExtraSmall
                }

                Label {
                    id: generationLabel
                    anchors.right: unitLabel.left
                    anchors.rightMargin: Theme.horizontalPageMargin / 4
                    anchors.baseline: nameLabel.baseline
                    text: generation
                    color: Theme.highlightColor
                    font.pixelSize: Theme.fontSizeLarge
                }

                Label {
                    id: unitLabel
                    anchors.right: parent.right
                    anchors.rightMargin: Theme.horizontalPageMargin
                    anchors.baseline: nameLabel.baseline
                    text: "MW"
                    color: Theme.highlightColor
                    font.pixelSize: Theme.fontSizeSmall
                }
            }
        }
        Component.onCompleted: {
            GridData.getData()
            if (autoRefreshConfig.value === true)
                updateTimer.start()
        }

        ViewPlaceholder {
            enabled: generationNow.count === 0
            text: qsTr("No data yet")
            hintText: qsTr("Pull down to refresh")
        }
    }

    Item {
        anchors.right: parent.right
        anchors.left: parent.left
        anchors.bottom: parent.bottom
        anchors.leftMargin: Theme.horizontalPageMargin
        anchors.rightMargin: Theme.horizontalPageMargin
        anchors.bottomMargin: Theme.paddingMedium
        height: Theme.itemSizeMedium

        Label {
            id: intensityLabelText
            anchors.bottom: parent.bottom
            text: qsTr("Carbon Intestisty")
            color: Theme.highlightColor
            font.pixelSize: Theme.fontSizeLarge
        }

        Label {
            id: intensityLabel
            anchors.right: intensityUnitLabel.left
            anchors.rightMargin: Theme.horizontalPageMargin / 4
            anchors.bottom: parent.bottom
            anchors.baseline: intensityLabelText.baseline
            color: Theme.highlightColor
            font.pixelSize: Theme.fontSizeLarge
        }

        Label {
            id: intensityUnitLabel
            anchors.right: parent.right
            anchors.bottom: parent.bottom
            anchors.baseline: intensityLabelText.baseline
            text: "gCO2/kWh"
            color: Theme.highlightColor
            font.pixelSize: Theme.fontSizeSmall
        }
        Component.onCompleted: GridData.getCarbonIntensity()
    }
}
