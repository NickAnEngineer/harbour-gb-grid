import QtQuick 2.6
import Sailfish.Silica 1.0
import "../gridData.js" as GridData
import "../listModelHelpers.js" as ListModelHelpers

Page {
    property int currentSort: 0

    id: page

    // The effective value will be restricted by ApplicationWindow.allowedOrientations
    allowedOrientations: Orientation.All

    onStatusChanged: {
        if (status === PageStatus.Active && pageStack.depth === 1)
            pageStack.pushAttached("SecondPage.qml", {})
    }

    Timer {
        id: updateTimer
        interval: 60 * 1000
        repeat: true
        running: false
        onTriggered: {
            console.log("Timer triggered")
            GridData.downloadData()
            GridData.getCarbonIntensity()
        }
    }

    // To enable PullDownMenu, place our content in a SilicaFlickable
    SilicaFlickable {
        anchors.fill: parent

        // PullDownMenu and PushUpMenu must be declared in SilicaFlickable, SilicaListView or SilicaGridView
        PullDownMenu {
            MenuItem {
                text: updateTimer.running ? "Disable auto refresh" : "Enable auto refresh"
                onClicked: updateTimer.running ? updateTimer.stop(
                                                     ) : updateTimer.start()
            }
            MenuItem {
                text: {
                    if (currentSort === 0)
                        return "Sort by generation"
                    else
                        return "Sort by fuel type"
                }
                onClicked: {
                    if (currentSort === 0)
                        currentSort = 1
                    else
                        currentSort = 0
                    GridData.sortModel(currentSort)
                }
            }
            MenuItem {
                text: "Refresh"
                onClicked: GridData.downloadData()
                visible: !updateTimer.running
            }
        }

        ListModel {
            id: generationModel
        }

        SilicaListView {
            id: generationNow
            anchors.fill: parent
            model: generationModel
            header: PageHeader {
                title: qsTr("GB Generation Mix")
            }
            delegate: BackgroundItem {
                id: delegate

                Item {
                    anchors.fill: parent
                    Label {
                        x: Theme.horizontalPageMargin
                        anchors.bottom: parent.bottom
                        text: name
                        color: Theme.highlightColor
                        font.pixelSize: Theme.fontSizeLarge
                    }

                    Label {
                        id: generationLabel
                        anchors.right: unitLabel.left
                        anchors.rightMargin: Theme.horizontalPageMargin / 4
                        anchors.bottom: parent.bottom
                        text: generation
                        color: Theme.highlightColor
                        font.pixelSize: Theme.fontSizeLarge
                    }

                    Label {
                        id: unitLabel
                        anchors.right: parent.right
                        anchors.rightMargin: Theme.horizontalPageMargin
                        anchors.bottom: parent.bottom
                        text: "MW"
                        color: Theme.highlightColor
                        font.pixelSize: Theme.fontSizeSmall
                    }
                }
            }
            Component.onCompleted: GridData.downloadData()
        }

        Item {
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.bottom: parent.bottom
            anchors.bottomMargin: Theme.paddingMedium
            anchors.topMargin: Theme.paddingMedium
            Label {
                x: Theme.horizontalPageMargin
                anchors.bottom: parent.bottom
                text: "Carbon Intestisty"
                color: Theme.highlightColor
                font.pixelSize: Theme.fontSizeLarge
            }

            Label {
                id: intensityLabel
                anchors.right: intensityUnitLabel.left
                anchors.rightMargin: Theme.horizontalPageMargin / 4
                anchors.bottom: parent.bottom
                color: Theme.highlightColor
                font.pixelSize: Theme.fontSizeLarge
            }

            Label {
                id: intensityUnitLabel
                anchors.right: parent.right
                anchors.rightMargin: Theme.horizontalPageMargin
                anchors.bottom: parent.bottom
                text: "gCO2/kWh"
                color: Theme.highlightColor
                font.pixelSize: Theme.fontSizeSmall
            }
            Component.onCompleted: GridData.getCarbonIntensity()
        }
    }
}
