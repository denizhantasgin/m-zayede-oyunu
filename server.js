const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, 'public')));

const POSITIONS = [
  { code: 'GK', label: 'Kaleci', icon: '🧤' },
  { code: 'RB', label: 'Sağ Bek', icon: '🛡️' },
  { code: 'RCB', label: 'Sağ Stoper', icon: '🧱' },
  { code: 'LCB', label: 'Sol Stoper', icon: '🧱' },
  { code: 'LB', label: 'Sol Bek', icon: '🛡️' },
  { code: 'CDM', label: 'Ön Libero', icon: '⚙️' },
  { code: 'CM', label: 'Merkez Orta Saha', icon: '🎯' },
  { code: 'CAM', label: 'Ofansif Orta Saha', icon: '✨' },
  { code: 'RW', label: 'Sağ Kanat', icon: '⚡' },
  { code: 'LW', label: 'Sol Kanat', icon: '⚡' },
  { code: 'ST', label: 'Santrafor', icon: '⚽' }
];

const PLAYER_POOL = [
  { pos: 'GK', name: 'Thibaut Courtois', nation: 'Belçika', ovr: 89, desc: 'Dev fiziği ve kritik kurtarışlarıyla kalesinde devleşen eldiven.' },
  { pos: 'GK', name: 'Alisson Becker', nation: 'Brezilya', ovr: 88, desc: 'Bire birlerde soğukkanlı, ayakları temiz modern kaleci.' },
  { pos: 'GK', name: 'Uğurcan Çakır', nation: 'Türkiye', ovr: 83, desc: 'Hızlı refleksleri ve penaltı sezgisiyle güven veren file bekçisi.' },
  { pos: 'RB', name: 'Achraf Hakimi', nation: 'Fas', ovr: 87, desc: 'Sağ koridoru tek başına domine eden süratli kanat beki.' },
  { pos: 'RB', name: 'Trent Alexander-Arnold', nation: 'İngiltere', ovr: 86, desc: 'Oyun kurucu gibi adrese teslim ortalar kesen sağ bek.' },
  { pos: 'RB', name: 'Ferdi Kadıoğlu', nation: 'Türkiye', ovr: 83, desc: 'Bitmeyen enerjisiyle hem savunmada hem hücumda etkili joker.' },
  { pos: 'RCB', name: 'Virgil van Dijk', nation: 'Hollanda', ovr: 89, desc: 'Hava toplarında geçilmez, savunmayı yöneten lider stoper.' },
  { pos: 'RCB', name: 'William Saliba', nation: 'Fransa', ovr: 87, desc: 'Sakinliği ve hızıyla rakiplere nefes aldırmayan duvar.' },
  { pos: 'RCB', name: 'Merih Demiral', nation: 'Türkiye', ovr: 82, desc: 'Sert müdahaleleri ve mücadeleci ruhuyla savaşçı stoper.' },
  { pos: 'LCB', name: 'Rúben Dias', nation: 'Portekiz', ovr: 88, desc: 'Pozisyon bilgisi kusursuz, savunma hattının beyni.' },
  { pos: 'LCB', name: 'Alessandro Bastoni', nation: 'İtalya', ovr: 86, desc: 'Sol ayağıyla geriden oyun kuran elit İtalyan stoper.' },
  { pos: 'LCB', name: 'Abdülkerim Bardakcı', nation: 'Türkiye', ovr: 82, desc: 'Sol stoperde güçlü fiziği ve uzun paslarıyla güven verir.' },
  { pos: 'LB', name: 'Theo Hernández', nation: 'Fransa', ovr: 87, desc: 'Patlayıcı hızı ve şut tehdidiyle hücumcu sol bek.' },
  { pos: 'LB', name: 'Alphonso Davies', nation: 'Kanada', ovr: 85, desc: 'Kanattan fırtına gibi esen durdurulması zor sol bek.' },
  { pos: 'LB', name: 'Federico Dimarco', nation: 'İtalya', ovr: 84, desc: 'Keskin ortaları ve duran toplarıyla asist makinesi.' },
  { pos: 'CDM', name: 'Rodri', nation: 'İspanya', ovr: 91, desc: 'Orta sahanın orkestra şefi, top kapma ve tempo ustası.' },
  { pos: 'CDM', name: 'Declan Rice', nation: 'İngiltere', ovr: 87, desc: 'İki ceza sahası arasında dinamo gibi çalışan ön libero.' },
  { pos: 'CDM', name: 'Lucas Torreira', nation: 'Uruguay', ovr: 83, desc: 'Pres gücü yüksek, rakip atakları kesen atom karınca.' },
  { pos: 'CM', name: 'Federico Valverde', nation: 'Uruguay', ovr: 88, desc: '90 dakika durmayan motoru ve füze şutlarıyla komple orta saha.' },
  { pos: 'CM', name: 'Pedri', nation: 'İspanya', ovr: 87, desc: 'Dar alanda top saklayan, oyunu ilmek ilmek işleyen maestro.' },
  { pos: 'CM', name: 'Orkun Kökçü', nation: 'Türkiye', ovr: 83, desc: 'Yaratıcı ara pasları ve uzak şutlarıyla skora katkı sağlar.' },
  { pos: 'CAM', name: 'Jude Bellingham', nation: 'İngiltere', ovr: 90, desc: 'Ceza sahasına geç koşularıyla gol atan süperstar 10 numara.' },
  { pos: 'CAM', name: 'Florian Wirtz', nation: 'Almanya', ovr: 88, desc: 'İnce bilek hareketleri ve yüksek oyun zekasıyla fark yaratır.' },
  { pos: 'CAM', name: 'Arda Güler', nation: 'Türkiye', ovr: 84, desc: 'Sol ayağındaki büyü ve kilit paslarıyla maç çözen genç yetenek.' },
  { pos: 'RW', name: 'Mohamed Salah', nation: 'Mısır', ovr: 89, desc: 'Sağdan içe kat edip uzak köşeyi bulan gol makinesi.' },
  { pos: 'RW', name: 'Lamine Yamal', nation: 'İspanya', ovr: 86, desc: 'Çalımları ve yaratıcılığıyla savunmaları dağıtan kanat yıldızı.' },
  { pos: 'RW', name: 'Bukayo Saka', nation: 'İngiltere', ovr: 87, desc: 'İstikrarlı oyunu ve keskin vuruşlarıyla sağ kanadın güvencesi.' },
  { pos: 'LW', name: 'Vinícius Júnior', nation: 'Brezilya', ovr: 90, desc: 'Bire birde durdurulamayan, hızı ve çalımlarıyla yıkan kanat.' },
  { pos: 'LW', name: 'Rafael Leão', nation: 'Portekiz', ovr: 86, desc: 'Uzun adımları ve estetik çalımlarıyla sol kanadın yıldızı.' },
  { pos: 'LW', name: 'Kerem Aktürkoğlu', nation: 'Türkiye', ovr: 82, desc: 'Savunma arkasına sarkan, hızlı ve skorer sol kanat.' },
  { pos: 'ST', name: 'Kylian Mbappé', nation: 'Fransa', ovr: 91, desc: 'Işık hızındaki deparları ve bitiriciliğiyle dünyanın en tehlikeli golcüsü.' },
  { pos: 'ST', name: 'Erling Haaland', nation: 'Norveç', ovr: 91, desc: 'Ceza sahası içinde yakaladığını affetmeyen gol canavarı.' },
  { pos: 'ST', name: 'Victor Osimhen', nation: 'Nijerya', ovr: 87, desc: 'Hava hakimiyeti, hızı ve bitmeyen presiyle tam bir golcü.' }
];

const rooms = new Map();

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return rooms.has(code) ? makeRoomCode() : code;
}

function buildAuctionQueue(orderMode, budget) {
  const scale = budget / 30;
  const posIndexTrack = {};
  const scaledPool = PLAYER_POOL.map((p) => {
    const baseStart = p.ovr >= 90 ? 2 : 1;
    const baseMin = p.ovr >= 90 ? 3 : p.ovr >= 86 ? 2 : 1;
    const baseMax = p.ovr >= 90 ? 6 : p.ovr >= 86 ? 4 : 3;
    return {
      ...p,
      startPrice: Math.max(1, Math.round(baseStart * scale)),
      minEst: Math.max(1, Math.round(baseMin * scale)),
      maxEst: Math.max(2, Math.round(baseMax * scale))
    };
  });

  let queue = [];
  if (orderMode === 'byPosition') {
    POSITIONS.forEach((pos) => {
      const group = scaledPool.filter((p) => p.pos === pos.code).sort(() => Math.random() - 0.5);
      queue.push(...group);
    });
  } else {
    queue = [...scaledPool].sort(() => Math.random() - 0.5);
  }

  return queue.map((p) => {
    posIndexTrack[p.pos] = (posIndexTrack[p.pos] || 0) + 1;
    return { ...p, posOrder: posIndexTrack[p.pos] };
  });
}

function send(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room) {
  const publicState = {
    code: room.code,
    maxPlayers: room.maxPlayers,
    phase: room.phase,
    initialBudget: room.initialBudget,
    orderMode: room.orderMode,
    managers: room.managers.map((m) => ({
      id: m.id,
      name: m.name,
      isAI: m.isAI,
      connected: m.isAI || Boolean(m.ws && m.ws.readyState === 1),
      budget: m.budget,
      squad: m.squad
    })),
    currentPlayer: room.auctionQueue[room.roundIndex] || null,
    roundIndex: room.roundIndex,
    totalRounds: room.auctionQueue.length,
    turnIndex: room.turnIndex,
    currentBid: room.currentBid,
    highestBidderIndex: room.highestBidderIndex,
    passed: room.passed,
    roundEnded: room.roundEnded,
    lastRoundOutcome: room.lastRoundOutcome,
    logs: room.logs
  };

  room.managers.forEach((m) => {
    if (m.ws) {
      send(m.ws, { type: 'state', myId: m.id, state: publicState });
    }
  });
}

function addLog(room, html) {
  room.logs.unshift({ html });
  if (room.logs.length > 40) room.logs.pop();
}

function getMinNextBid(room) {
  const currentPlayer = room.auctionQueue[room.roundIndex];
  return room.highestBidderIndex === null ? currentPlayer.startPrice : room.currentBid + 1;
}

function startRound(room) {
  if (room.aiTimer) {
    clearTimeout(room.aiTimer);
    room.aiTimer = null;
  }
  const playerObj = room.auctionQueue[room.roundIndex];
  room.currentBid = playerObj.startPrice;
  room.highestBidderIndex = null;
  room.roundEnded = false;
  room.lastRoundOutcome = null;
  room.passed = room.managers.map((m) => Boolean(m.squad[playerObj.pos]));

  addLog(room, `📢 <strong>${room.roundIndex + 1}/33:</strong> ${playerObj.name} (${playerObj.pos} • ${playerObj.ovr} GEN) — Açılış: ${playerObj.startPrice} ₺`);

  const eligible = room.managers.filter((_, idx) => !room.passed[idx]);
  if (eligible.length === 0) {
    finishRound(room, null, 'Tüm menajerlerin bu mevkisi zaten dolu olduğu için transfer gerçekleşmedi.');
    return;
  }

  const count = room.managers.length;
  let startTurn = room.roundIndex % count;
  let guard = 0;
  while (room.passed[startTurn] && guard < count) {
    startTurn = (startTurn + 1) % count;
    guard++;
  }
  room.turnIndex = startTurn;
  broadcastRoom(room);
  scheduleAI(room);
}

function finishRound(room, winnerIndex, customReason = null) {
  if (room.aiTimer) {
    clearTimeout(room.aiTimer);
    room.aiTimer = null;
  }
  room.roundEnded = true;
  const playerObj = room.auctionQueue[room.roundIndex];

  if (winnerIndex !== null) {
    const winner = room.managers[winnerIndex];
    winner.budget -= room.currentBid;
    winner.squad[playerObj.pos] = { ...playerObj, paid: room.currentBid };
    room.lastRoundOutcome = {
      sold: true,
      winnerId: winner.id,
      winnerName: winner.name,
      price: room.currentBid,
      playerName: playerObj.name,
      pos: playerObj.pos
    };
    addLog(room, `🔨 <strong>TRANSFER!</strong> ${playerObj.name} (${playerObj.pos}), ${room.currentBid} ₺ ile <strong>${winner.name}</strong> kadrosuna katıldı!`);
  } else {
    room.lastRoundOutcome = {
      sold: false,
      reason: customReason || `Hiçbir menajer teklif vermediği için ${playerObj.name} serbest kaldı.`
    };
    addLog(room, `🚫 ${playerObj.name} için anlaşma sağlanamadı.`);
  }
  broadcastRoom(room);
}

function advanceTurn(room) {
  const activeCount = room.passed.filter((p) => !p).length;
  if (room.highestBidderIndex !== null && activeCount === 1 && !room.passed[room.highestBidderIndex]) {
    finishRound(room, room.highestBidderIndex);
    return;
  }
  if (activeCount === 0) {
    finishRound(room, room.highestBidderIndex);
    return;
  }

  const count = room.managers.length;
  let next = (room.turnIndex + 1) % count;
  let guard = 0;
  while (room.passed[next] && guard < count) {
    next = (next + 1) % count;
    guard++;
  }

  if (next === room.highestBidderIndex) {
    finishRound(room, room.highestBidderIndex);
    return;
  }

  room.turnIndex = next;
  broadcastRoom(room);
  scheduleAI(room);
}

function handleBid(room, managerId, amount) {
  if (room.phase !== 'playing' || room.roundEnded || room.turnIndex !== managerId) return;
  const manager = room.managers[managerId];
  const minBid = getMinNextBid(room);
  if (isNaN(amount) || amount < minBid || amount > manager.budget) return;

  room.currentBid = amount;
  room.highestBidderIndex = managerId;
  addLog(room, `💰 <strong>${manager.name}</strong> ${amount} ₺ teklif verdi.`);
  advanceTurn(room);
}

function handlePass(room, managerId) {
  if (room.phase !== 'playing' || room.roundEnded || room.turnIndex !== managerId) return;
  const manager = room.managers[managerId];
  room.passed[managerId] = true;
  addLog(room, `✋ <strong>${manager.name}</strong> pas geçti.`);
  advanceTurn(room);
}

function scheduleAI(room) {
  if (room.phase !== 'playing' || room.roundEnded) return;
  const currentManager = room.managers[room.turnIndex];
  if (!currentManager || !currentManager.isAI) return;

  room.aiTimer = setTimeout(() => {
    const playerObj = room.auctionQueue[room.roundIndex];
    const minBid = getMinNextBid(room);
    const filledCount = Object.keys(currentManager.squad).length;
    const remainingSlots = 11 - filledCount;
    const maxSpendable = Math.max(0, currentManager.budget - Math.max(0, remainingSlots - 1));
    const estMid = (playerObj.minEst + playerObj.maxEst) / 2;
    const urgency = playerObj.posOrder === 3 ? 1.2 : 1.0;
    const maxWilling = Math.min(maxSpendable, Math.round(estMid * urgency * (0.85 + Math.random() * 0.25)));

    if (minBid <= maxWilling && currentManager.budget >= minBid) {
      const jumpOptions = [0, 1, 2].filter((j) => minBid + j <= maxWilling && minBid + j <= currentManager.budget);
      const jump = jumpOptions[Math.floor(Math.random() * jumpOptions.length)] || 0;
      handleBid(room, currentManager.id, minBid + jump);
    } else {
      handlePass(room, currentManager.id);
    }
  }, 850);
}

wss.on('connection', (ws) => {
  let currentRoom = null;
  let myId = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'create_room') {
      const code = makeRoomCode();
      const budget = parseInt(msg.budget, 10) || 30;
      const maxPlayers = parseInt(msg.maxPlayers, 10) === 2 ? 2 : 3;
      const orderMode = msg.orderMode === 'shuffled' ? 'shuffled' : 'byPosition';
      const name = (msg.playerName || 'Menajer 1').trim().slice(0, 16) || 'Menajer 1';

      const room = {
        code,
        maxPlayers,
        phase: 'lobby',
        initialBudget: budget,
        orderMode,
        managers: [{ id: 0, name, isAI: false, ws, budget, squad: {} }],
        auctionQueue: [],
        roundIndex: 0,
        turnIndex: 0,
        currentBid: 0,
        highestBidderIndex: null,
        passed: [false, false, false],
        roundEnded: false,
        lastRoundOutcome: null,
        logs: [],
        aiTimer: null
      };
      rooms.set(code, room);
      currentRoom = room;
      myId = 0;
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'join_room') {
      const code = (msg.roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        send(ws, { type: 'error', message: 'Oda bulunamadı. Kodu kontrol edin.' });
        return;
      }
      if (room.phase !== 'lobby') {
        send(ws, { type: 'error', message: 'Bu odadaki müzayede çoktan başladı.' });
        return;
      }
      if (room.managers.length >= room.maxPlayers) {
        send(ws, { type: 'error', message: `Bu oda dolu (${room.maxPlayers}/${room.maxPlayers}).` });
        return;
      }
      const id = room.managers.length;
      const name = (msg.playerName || `Menajer ${id + 1}`).trim().slice(0, 16) || `Menajer ${id + 1}`;
      room.managers.push({ id, name, isAI: false, ws, budget: room.initialBudget, squad: {} });
      currentRoom = room;
      myId = id;
      broadcastRoom(room);
      return;
    }

    if (!currentRoom) return;

    if (msg.type === 'fill_bots' && myId === 0 && currentRoom.phase === 'lobby') {
      const botNames = ['Bot Guardiola', 'Bot Klopp', 'Bot Ancelotti'];
      while (currentRoom.managers.length < currentRoom.maxPlayers) {
        const id = currentRoom.managers.length;
        currentRoom.managers.push({
          id,
          name: botNames[id] || `Bot ${id + 1}`,
          isAI: true,
          ws: null,
          budget: currentRoom.initialBudget,
          squad: {}
        });
      }
      broadcastRoom(currentRoom);
      return;
    }

    if (msg.type === 'start_game' && myId === 0 && currentRoom.phase === 'lobby') {
      if (currentRoom.managers.length < currentRoom.maxPlayers) {
        send(ws, { type: 'error', message: `Başlamak için ${currentRoom.maxPlayers} menajer olmalı (boş yerleri bot ile doldurabilirsiniz).` });
        return;
      }
      currentRoom.phase = 'playing';
      currentRoom.auctionQueue = buildAuctionQueue(currentRoom.orderMode, currentRoom.initialBudget);
      currentRoom.roundIndex = 0;
      currentRoom.logs = [];
      startRound(currentRoom);
      return;
    }

    if (msg.type === 'bid') {
      handleBid(currentRoom, myId, parseInt(msg.amount, 10));
      return;
    }

    if (msg.type === 'pass') {
      handlePass(currentRoom, myId);
      return;
    }

    if (msg.type === 'next_round' && currentRoom.phase === 'playing' && currentRoom.roundEnded) {
      currentRoom.roundIndex++;
      if (currentRoom.roundIndex >= currentRoom.auctionQueue.length) {
        currentRoom.phase = 'gameover';
        broadcastRoom(currentRoom);
      } else {
        startRound(currentRoom);
      }
      return;
    }

    if (msg.type === 'restart_game' && myId === 0 && currentRoom.phase === 'gameover') {
      currentRoom.managers.forEach((m) => {
        m.budget = currentRoom.initialBudget;
        m.squad = {};
      });
      currentRoom.phase = 'playing';
      currentRoom.auctionQueue = buildAuctionQueue(currentRoom.orderMode, currentRoom.initialBudget);
      currentRoom.roundIndex = 0;
      currentRoom.logs = [];
      startRound(currentRoom);
    }
  });

  ws.on('close', () => {
    if (currentRoom) {
      broadcastRoom(currentRoom);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Online Müzayede sunucusu http://localhost:${PORT} adresinde çalışıyor`);
});
