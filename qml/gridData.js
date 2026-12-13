var dataNames = ["BIOMASS", "CCGT", "COAL", "INTELEC", "INTFR", "INTEW", "INTGRNL", "INTIFA2", "INTIRL", "INTNED", "INTNEM", "INTNSL", "INTVKL", "NPSHYD", "NUCLEAR", "OCGT", "OIL", "OTHER", "PS", "WIND"]
var friendlyNames = ["Biomass", "Gas", "Coal", "ElecLink", "France", "Ireland", "Greenlink", "IFA2", "Ireland", "Netherlands", "Belgium", "North Sea Link", "Denmark", "Hydro", "Nuclear", "Gas", "Oil", "Other", "Hydro", "Wind"]
var secondaryNames = ["", "CCGT", "", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Non Pumped", "", "OCGT", "", "", "Pumped", ""]
var zeroCarbonSource = [false, false, false, false, false, false, false, false, false, false, false, false, false, true, true, false, false, false, true, true]
var nameCount = 20
var historicalNames = ["Biomass", "Coal", "Imports", "Gas", "Nuclear", "Other", "Hydro", "Solar", "Wind"]

function compareGeneration(a, b) {
    return b['generation'] - a['generation']
}

function compareName(a, b) {
    var aName = a['name'].toLowerCase()
    var bName = b['name'].toLowerCase()
    var compareResult = aName.localeCompare(bName)
    return compareResult
}

function sortGenerationModel(sort) {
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
    var secondaryName = ""
    for (var i = 0; i < nameCount; i++) {
        if (dataNames[i] === fuelType) {
            friendlyName = friendlyNames[i]
            secondaryName = secondaryNames[i]
        }
    }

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
                                   "secondaryName": secondaryName,
                                   "generation": generation,
                                   "touched": true
                               })
}

// delete anything we didn't get new data for this time round
function cleanGenerationModel() {
    for (var i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        if (!item.touched) {
            generationModel.remove(i)
            i = 0
        }
    }

    for (i = 0; i < generationModel.count; i++)
        generationModel.setProperty(i, "touched", false)
}

function updateTotalGeneration() {
    var runningTotal = 0
    var runningZeroCarbon = 0
    for (var i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        runningTotal += Math.abs(item.generation)
        for (var j = 0; j < nameCount; j++) {
            if (dataNames[j] === item.fuelType && zeroCarbonSource[j])
                runningZeroCarbon += Math.abs(item.generation)
        }
    }
    var gwTotal = runningTotal / 1000
    coverGenerationText = gwTotal.toFixed(2)
    var percentZeroCarbon = Math.round((runningZeroCarbon / runningTotal) * 100)
    coverZeroCarbonText = percentZeroCarbon.toFixed()
}

function averageHistoricalData(data) {
    var sum = 0
    for (var i = 0; i < data.length; i++)
        sum += data[i]
    return sum / data.length
}

function setHistoricalDataInModel(data) {
    //if empty insert all
    var dataSet = data['data']
    if (historicalGenerationModel.count === 0) {
        for (var i = 0; i < historicalNames.length; i++) {
            historicalGenerationModel.insert(0, {
                                                 "name": historicalNames[i],
                                                 "data": {
                                                     "time": data['time'],
                                                     "data": dataSet[historicalNames[i]]
                                                 },
                                                 "average": averageHistoricalData(
                                                                dataSet[historicalNames[i]])
                                             })
        }
    } else {
        //if not empty append new data
        var item = historicalGenerationModel.get(0)
        var time = item['data']['time']
        var lastTime = new Date(time[time.length - 1])
        var newDataCount = 0
        for (var j = time.length - 1; j >= 0; j--) {
            if (new Date(time[j]) > lastTime)
                newDataCount++
            else
                break
        }

        if (newDataCount > 0) {
            for (j = 0; j < historicalGenerationModel.count; j++) {
                item = historicalGenerationModel.get(j)
                for (var k = 0; k < historicalNames.length; k++) {
                    if (item['name'] === historicalNames[k]) {
                        var itemTime = item['data']['time']
                        itemTime = itemTime.slice(newDataCount)
                        var newTimeData = dataset[historicalNames[k]].slice(
                                    -newDataCount)

                        var itemData = item['data']['data']
                        itemData = itemData.slice(newDataCount)
                        var newData = dataset[historicalNames[k]].slice(
                                    -newDataCount)

                        for (var l = 0; l < newDataCount; l++) {
                            itemTime.push(newTimeData[l])
                            itemData.push(newData[l])
                        }

                        var newAverage = averageHistoricalData(itemData)

                        historicalGenerationModel.setProperty(k, "data", {
                                                                  "time": itemTime,
                                                                  "data": itemData
                                                              })
                        historicalGenerationModel.setProperty(k, "average",
                                                              newAverage)
                        break
                    }
                }
            }
        }
    }
}

function getData() {
    getGenerationData()
    getCarbonIntensity()
    getIntensityForecastData()
    getHistoricalGenerationData()
}

function getGenerationData() {
    var nowTs = Date.now()
    var endTime = nowTs - (nowTs % (5 * 60 * 1000))
    var startTime = endTime - (5 * 60 * 1000)
    var startDate = new Date(startTime)
    var endDate = new Date(endTime)
    var startString = startDate.toISOString()
    var endString = endDate.toISOString()
    var url = "https://data.elexon.co.uk/bmrs/api/v1/generation/outturn/summary?startTime="
            + startString + "&endTime=" + endString + "&includeNegativeGeneration=true&format=json"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            if (responseJSON[0] === undefined) {
                console.error("response undefined !!!")
                console.error(httpReq.statusText)
            }
            var data = responseJSON[0]['data']
            for (var x = 0; x < data.length; x++) {
                var item = data[x]
                setDataInModel(item['fuelType'], item['generation'])
            }
            cleanGenerationModel()
            updateTotalGeneration()
            sortGenerationModel(currentSortConfig.value)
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
            var data = responseJSON['data'][0]['intensity']['forecast']
            intensityLabel.text = data
            coverCarbonIntensityText = data
            console.log("Got carbon intensity")
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}

function getIntensityForecastData() {
    var nowTs = new Date()
    var timeString = nowTs.toISOString()
    var url = "https://api.carbonintensity.org.uk/intensity/" + timeString + "/fw24h"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            var data = responseJSON['data']
            if (data.length > 0) {
                forecastListModel.clear()
                for (var i = 0; i < data.length; i++) {
                    var item = data[i]
                    var itemNext = data[i + 1]
                    var fromTime = new Date(item['from'])
                    var toTime
                    var timeRangeString
                    var intensity
                    var fromHours
                    var fromMins
                    var toHours
                    var toMins

                    // downsample to hourly
                    if (fromTime.getMinutes() === 0) {
                        toTime = new Date(itemNext['to'])
                        fromHours = fromTime.getHours(
                                    ) === 0 ? "00" : fromTime.getHours()
                        fromMins = fromTime.getMinutes(
                                    ) === 0 ? "00" : fromTime.getMinutes()
                        toHours = toTime.getHours(
                                    ) === 0 ? "00" : toTime.getHours()
                        toMins = toTime.getMinutes(
                                    ) === 0 ? "00" : toTime.getMinutes()
                        timeRangeString = fromHours + ":" + fromMins + " - "
                                + toHours + ":" + toMins
                        var intensity1 = item['intensity']['forecast']
                        var intensity2 = itemNext['intensity']['forecast']
                        intensity = Math.round((intensity1 + intensity2) / 2)
                        i++
                    } else {
                        toTime = new Date(item['to'])
                        fromHours = fromTime.getHours(
                                    ) === 0 ? "00" : fromTime.getHours()
                        fromMins = fromTime.getMinutes(
                                    ) === 0 ? "00" : fromTime.getMinutes()
                        toHours = toTime.getHours(
                                    ) === 0 ? "00" : toTime.getHours()
                        toMins = toTime.getMinutes(
                                    ) === 0 ? "00" : toTime.getMinutes()
                        timeRangeString = fromHours + ":" + fromMins + " - "
                                + toHours + ":" + toMins
                        intensity = item['intensity']['forecast']
                    }

                    forecastListModel.append({
                                                 "timeRange": timeRangeString,
                                                 "intensity": intensity
                                             })
                }
            }
            console.log("Got carbon intensity forecast")
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}

function getHistoricalGenerationData() {
    var nowTs = new Date()
    var timeString = nowTs.toISOString()
    var url = "https://api.carbonintensity.org.uk/generation/" + timeString + "/pt24h"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            var data = responseJSON['data']
            if (data.length > 0) {
                var timeArray = []
                var biomass = []
                var coal = []
                var imports = []
                var gas = []
                var nuclear = []
                var other = []
                var hydro = []
                var solar = []
                var wind = []
                for (var i = 0; i < data.length; i++) {
                    var item = data[i]
                    timeArray.push(item['from'])
                    var mix = item['generationmix']
                    for (var j = 0; j < mix.length; j++) {
                        var mixPart = mix[j]
                        switch (mixPart['fuel']) {
                        case 'biomass':
                            biomass.push(mixPart['perc'])
                            break
                        case 'coal':
                            coal.push(mixPart['perc'])
                            break
                        case 'imports':
                            imports.push(mixPart['perc'])
                            break
                        case 'gas':
                            gas.push(mixPart['perc'])
                            break
                        case 'nuclear':
                            nuclear.push(mixPart['perc'])
                            break
                        case 'other':
                            other.push(mixPart['perc'])
                            break
                        case 'hydro':
                            hydro.push(mixPart['perc'])
                            break
                        case 'solar':
                            solar.push(mixPart['perc'])
                            break
                        case 'wind':
                            wind.push(mixPart['perc'])
                        }
                    }
                }
            }

            setHistoricalDataInModel({
                                         "time": timeArray,
                                         "data": {
                                             "Biomass": biomass,
                                             "Coal": coal,
                                             "Imports": imports,
                                             "Gas": gas,
                                             "Nuclear": nuclear,
                                             "Other": other,
                                             "Hydro": hydro,
                                             "Solar": solar,
                                             "Wind": wind
                                         }
                                     })

            console.log("Got historical generation")
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}
