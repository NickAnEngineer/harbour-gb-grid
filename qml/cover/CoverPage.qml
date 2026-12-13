import QtQuick 2.0
import Sailfish.Silica 1.0
import QtQuick.Layouts 1.1

CoverBackground {
    ColumnLayout {
        anchors.leftMargin: Theme.paddingLarge
        anchors.rightMargin: Theme.paddingLarge
        anchors.topMargin: Theme.paddingMedium
        anchors.bottomMargin: Theme.paddingMedium
        anchors.fill: parent
        spacing: Theme.paddingSmall

        Label {
            anchors.centerIn: parent.horizontalCenter
            Layout.alignment: Qt.AlignCenter
            text: qsTr("GB Grid: Now")
            font.pixelSize: Theme.fontSizeMedium
        }
        //vertical spacer
        Item {
            Layout.fillHeight: true
            Layout.fillWidth: true
        }
        Label {
            text: qsTr("Generation")
            anchors.centerIn: parent.horizontalCenter
            Layout.alignment: Qt.AlignCenter
            font.pixelSize: Theme.fontSizeMedium
            color: Theme.highlightColor
        }
        Row {
            anchors.centerIn: parent.horizontalCenter
            Layout.alignment: Qt.AlignCenter
            Label {
                id: coverTextGenerationLabel
                text: coverGenerationText
                font.pixelSize: Theme.fontSizeMedium
            }
            Label {
                text: " GW"
                font.pixelSize: Theme.fontSizeSmall
                anchors.baseline: coverTextGenerationLabel.baseline
                color: Theme.secondaryColor
            }
        }
        //vertical spacer
        Item {
            Layout.fillHeight: true
            Layout.fillWidth: true
        }
        Label {
            text: qsTr("Zero Carbon")
            Layout.alignment: Qt.AlignCenter
            anchors.centerIn: parent.horizontalCenter
            font.pixelSize: Theme.fontSizeMedium
            color: Theme.highlightColor
        }
        Row {
            Layout.alignment: Qt.AlignCenter
            anchors.centerIn: parent.horizontalCenter
            Label {
                id: coverZeroCarbonLabel
                text: coverZeroCarbonText
                font.pixelSize: Theme.fontSizeMedium
            }
            Label {
                text: " %"
                font.pixelSize: Theme.fontSizeSmall
                anchors.baseline: coverZeroCarbonLabel.baseline
                color: Theme.secondaryColor
            }
        }
        //vertical spacer
        Item {
            Layout.fillHeight: true
            Layout.fillWidth: true
        }
        Label {
            text: qsTr("Carbon Intensity")
            Layout.alignment: Qt.AlignCenter
            anchors.centerIn: parent.horizontalCenter
            font.pixelSize: Theme.fontSizeMedium
            color: Theme.highlightColor
        }
        Row {
            Layout.alignment: Qt.AlignCenter
            anchors.centerIn: parent.horizontalCenter
            Label {
                id: coverCarbonIntenistyLabel
                text: coverCarbonIntensityText
                font.pixelSize: Theme.fontSizeMedium
            }
            Label {
                text: " gCO2/kWh"
                font.pixelSize: Theme.fontSizeSmall
                anchors.baseline: coverCarbonIntenistyLabel.baseline
                color: Theme.secondaryColor
            }
        }
        //vertical spacer
        Item {
            Layout.fillHeight: true
            Layout.fillWidth: true
        }
    }
}
