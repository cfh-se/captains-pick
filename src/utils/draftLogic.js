export function calculatePickOrder(teams, orderType) {
  const teamIds = teams.map(t => t.id)
  
  if (orderType === 'random') {
    const shuffled = [...teamIds]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }
  
  return teamIds
}

export function getCurrentTeam(pickOrder, currentPick, draftType) {
  if (pickOrder.length === 0) return null
  
  if (draftType === 'snake') {
    const round = Math.floor(currentPick / pickOrder.length)
    const positionInRound = currentPick % pickOrder.length
    
    if (round % 2 === 0) {
      // Forward order
      return pickOrder[positionInRound]
    } else {
      // Reverse order
      return pickOrder[pickOrder.length - 1 - positionInRound]
    }
  } else {
    // Linear draft
    return pickOrder[currentPick % pickOrder.length]
  }
}

export function getNextPick(pickOrder, currentPick, draftType) {
  return getCurrentTeam(pickOrder, currentPick + 1, draftType)
}

export function getFullPickOrder(pickOrder, totalPicks, draftType) {
  const fullOrder = []
  for (let i = 0; i < totalPicks; i++) {
    fullOrder.push({
      pickNumber: i + 1,
      teamId: getCurrentTeam(pickOrder, i, draftType)
    })
  }
  return fullOrder
}
