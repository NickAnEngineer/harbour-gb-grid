import QtQuick 2.6
import Sailfish.Silica 1.0

Page {
    // The effective value will be restricted by ApplicationWindow.allowedOrientations
    allowedOrientations: Orientation.All

    SilicaListView {
        id: intensityForecastListView
        anchors.fill: parent
        anchors.bottomMargin: Theme.itemSizeMedium
        model: forecastListModel
        header: PageHeader {
            title: qsTr("Carbon Intensity Forecast")
        }

        delegate: BackgroundItem {
            id: delegate

            Item {
                anchors.fill: parent
                Label {
                    id: timeRangeLabel
                    anchors.left: parent.left
                    anchors.leftMargin: Theme.horizontalPageMargin
                    anchors.verticalCenter: parent.verticalCenter
                    text: timeRange
                    color: Theme.highlightColor
                    font.pixelSize: Theme.fontSizeLarge
                }

                Label {
                    id: intensityLabel
                    anchors.right: unitLabel.left
                    anchors.rightMargin: Theme.horizontalPageMargin / 4
                    anchors.baseline: timeRangeLabel.baseline
                    text: intensity
                    color: Theme.highlightColor
                    font.pixelSize: Theme.fontSizeLarge
                }

                Label {
                    id: unitLabel
                    anchors.right: parent.right
                    anchors.rightMargin: Theme.horizontalPageMargin
                    anchors.baseline: timeRangeLabel.baseline
                    text: "gCO2/kWh"
                    color: Theme.highlightColor
                    font.pixelSize: Theme.fontSizeSmall
                }
            }
        }

        ViewPlaceholder {
            enabled: intensityForecastListView.count === 0
            text: qsTr("No data yet")
        }
    }
}
