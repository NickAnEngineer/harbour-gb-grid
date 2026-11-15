import QtQuick 2.0
import Sailfish.Silica 1.0
import "pages"

ApplicationWindow {
    property int coverGenerationText
    property string coverCarbonIntensityText
    property int coverZeroCarbonText

    initialPage: Component {
        GenerationPage {}
    }
    cover: Qt.resolvedUrl("cover/CoverPage.qml")
    allowedOrientations: defaultAllowedOrientations
}
