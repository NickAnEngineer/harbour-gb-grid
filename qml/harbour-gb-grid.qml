import QtQuick 2.0
import Sailfish.Silica 1.0
import "pages"

ApplicationWindow {
    id: root

    property int coverGenerationText
    property string coverCarbonIntensityText
    property int coverZeroCarbonText

    ListModel {
        id: generationModel
    }

    ListModel {
        id: forecastListModel
    }

    initialPage: Component {
        GenerationPage {}
    }
    cover: Qt.resolvedUrl("cover/CoverPage.qml")
    allowedOrientations: defaultAllowedOrientations
}
