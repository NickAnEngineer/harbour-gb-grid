import QtQuick 2.0
import Sailfish.Silica 1.0
import "pages"

ApplicationWindow {
    id: root

    property string coverGenerationText
    property string coverCarbonIntensityText
    property string coverZeroCarbonText

    ListModel {
        id: historicalGenerationModel
    }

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
