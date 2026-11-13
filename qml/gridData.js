var dataNames = ["BIOMASS", "CCGT", "COAL", "INTELEC", "INTFR", "INTEW", "INTGRNL", "INTIFA2", "INTIRL", "INTNED", "INTNEM", "INTNSL", "INTVKL", "NPSHYD", "NUCLEAR", "OCGT", "OIL", "OTHER", "PS", "WIND"]
var friendlyNames = ["Biomass", "Gas", "Coal", "Interconnect ElecLink", "Interconnect France", "Interconnect Ireland", "Interconnect Greenlink", "Interconnect IFA2", "Interconnect Ireland", "Interconnect Netherlands", "Interconnect Belgium", "Interconnect North Sea Link", "Interconnect Denmark", "Hydro", "Nuclear", "Gas", "Oil", "Other", "Hydro", "Wind"]
var zeroCarbonSource = [false, false, false, false, false, false, false, false, false, false, false, false, false, true, true, false, false, false, true, true]
var nameCount = 20

var totalGeneration = 0
var percentZeroCarbon = 0

function compareGeneration(a, b) {
    return b['generation'] - a['generation']
}

function compareName(a, b) {
    var aName = a['name'].toLowerCase()
    var bName = b['name'].toLowerCase()
    var compareResult = aName.localeCompare(bName)
    return compareResult
}

function sortModel(sort) {
    if (sort === 0)
        ListModelHelpers.listModelSort(generationModel, compareName)
    else if (sort === 1)
        ListModelHelpers.listModelSort(generationModel, compareGeneration)
}

function setDataInModel(fuelType, generation) {
    // dont show 0's
    if (generation === 0)
        return

    // find name
    var friendlyName = ""
    for (var i = 0; i < nameCount; i++)
        if (dataNames[i] === fuelType)
            friendlyName = friendlyNames[i]

    // find and update the data
    var found = false
    for (i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        if (item.fuelType === fuelType) {
            generationModel.setProperty(i, "generation", generation)
            generationModel.setProperty(i, "touched", true)
            console.log("Updating " + fuelType)
            found = true
        }
    }
    // insert if we don't find
    if (!found)
        generationModel.insert(0, {
                                   "fuelType": fuelType,
                                   "name": friendlyName,
                                   "generation": generation,
                                   "touched": true
                               })
}

function cleanModel() {
    for (var i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        if (!item.touched) {
            generationModel.remove(i)
            i = 0
        }
    }
}

function updateTotalGeneration() {
    var runningTotal = 0
    var runningZeroCarbon = 0
    for (var i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        runningTotal += item.generation
        for (var j = 0; j < nameCount; j++) {
            if (dataNames[j] === item.fuelType && zeroCarbonSource[j])
                runningZeroCarbon += item.generation
        }
    }
    totalGeneration = runningTotal
    coverGenerationText = runningTotal
    percentZeroCarbon = Math.round((runningZeroCarbon / runningTotal) * 100)
    coverZeroCarbonText = percentZeroCarbon
}

function downloadData() {
    var nowTs = Date.now()
    var endTime = nowTs - (nowTs % (5 * 60 * 1000))
    var startTime = endTime - (5 * 60 * 1000)
    var startDate = new Date(startTime)
    var endDate = new Date(endTime)
    var startString = startDate.toISOString()
    var endString = endDate.toISOString()
    var url = "https://data.elexon.co.uk/bmrs/api/v1/generation/outturn/summary?startTime="
            + startString + "&endTime=" + endString + "&includeNegativeGeneration=false&format=json"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            var data = responseJSON[0]['data']
            if (responseJSON[0] === undefined) {
                console.error("response undefined !!!")
                console.error(httpReq.responseText)
            }
            for (var x = 0; x < data.length; x++) {
                var item = data[x]
                setDataInModel(item['fuelType'], item['generation'])
            }
            cleanModel()
            updateTotalGeneration()
            sortModel(currentSort)
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}

function getCarbonIntensity() {
    var url = "https://api.carbonintensity.org.uk/intensity"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            var data = responseJSON['data'][0]['intensity']['actual']
            intensityLabel.text = data
            coverCarbonIntensityText = data
            console.log("Got carbon intensity")
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}
