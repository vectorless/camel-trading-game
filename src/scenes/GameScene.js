import Phaser from 'phaser';
import { createGameState, setupRound } from '../game/GameState.js';
import { takeOneGood, takeAllCamels, exchangeGoods, sellCards, endTurn } from '../game/TurnManager.js';
import { scoreRound, checkGameOver, prepareNextRound } from '../game/RoundManager.js';
import { aiDecide } from '../game/AI.js';
import { MarketDisplay } from '../ui/MarketDisplay.js';
import { HandDisplay } from '../ui/HandDisplay.js';
import { HerdDisplay } from '../ui/HerdDisplay.js';
import { TokenDisplay } from '../ui/TokenDisplay.js';
import { ActionPanel } from '../ui/ActionPanel.js';
import { MessageBar } from '../ui/MessageBar.js';
import { ScoreDisplay } from '../ui/ScoreDisplay.js';
import { HAND_LIMIT, EXPENSIVE_GOODS, GAME_WIDTH } from '../constants.js';
import { drawBackground } from '../ui/Background.js';
import { CamelSelector } from '../ui/CamelSelector.js';
import { NpcDisplay } from '../ui/NpcDisplay.js';
import { getCharacter } from '../game/Characters.js';

// Interaction modes
const MODE = {
  IDLE: 'idle',
  ACTION_SELECT: 'action_select',
  TAKE_ONE: 'take_one',
  EXCHANGE_TAKE: 'exchange_take',
  EXCHANGE_GIVE: 'exchange_give',
  SELL: 'sell',
  AI_TURN: 'ai_turn',
};

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.existingState = data?.state || null;
    this.characterId = data?.characterId || data?.state?._characterId || 'zara';
    this.character = getCharacter(this.characterId);
  }

  create() {
    // Initialize or continue game state
    if (this.existingState) {
      this.state = this.existingState;
      setupRound(this.state);
    } else {
      this.state = createGameState();
      setupRound(this.state);
    }
    this.state._characterId = this.characterId;

    this.mode = MODE.IDLE;
    this.selectedMarketIndices = [];
    this.selectedHandCardIds = [];
    this.selectedSellType = null;
    this.camelsToGive = 0;

    // Draw themed background
    drawBackground(this);

    // Create UI
    this.messageBar = new MessageBar(this);
    this.tokenDisplay = new TokenDisplay(this);
    this.marketDisplay = new MarketDisplay(this);
    this.playerHand = new HandDisplay(this, true);
    this.aiHand = new HandDisplay(this, false);
    this.playerHerd = new HerdDisplay(this, true);
    this.aiHerd = new HerdDisplay(this, false);
    this.actionPanel = new ActionPanel(this);
    this.scoreDisplay = new ScoreDisplay(this, this.character.shortName);

    // Camel selector widget for exchange
    this.camelSelector = new CamelSelector(this, 100, 600);

    // NPC rival character
    this.npcDisplay = new NpcDisplay(this, this.character);

    // Help button (top-right "?")
    this.createHelpButton();

    this.refreshDisplay();
    this.startPlayerTurn();
  }

  refreshDisplay() {
    this.marketDisplay.render(this.state.market);
    this.playerHand.render(this.state.players[0].hand);
    this.aiHand.render(this.state.players[1].hand);
    this.playerHerd.update(this.state.players[0].herd.length);
    this.aiHerd.update(this.state.players[1].herd.length);
    this.tokenDisplay.update(this.state.goodsTokenStacks, this.state.bonusTokenStacks);
    this.scoreDisplay.update(this.state);
  }

  createHelpButton() {
    const hx = GAME_WIDTH - 30;
    const hy = 20;
    const bg = this.add.graphics();
    bg.fillStyle(0x1a2a4a, 0.9);
    bg.fillCircle(hx, hy, 14);
    bg.lineStyle(1.5, 0x4a8adf, 0.8);
    bg.strokeCircle(hx, hy, 14);
    this.add.text(hx, hy, '?', {
      fontSize: '18px', fontFamily: 'Georgia, serif', color: '#aaccff', fontStyle: 'bold',
    }).setOrigin(0.5);
    const hit = this.add.circle(hx, hy, 14, 0x000000, 0);
    hit.setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      this.scene.start('InstructionsScene', { returnTo: 'GameScene', returnData: { state: this.state } });
    });
  }

  clearSelections() {
    this.selectedMarketIndices = [];
    this.selectedHandCardIds = [];
    this.selectedSellType = null;
    this.camelsToGive = 0;
    this.camelSelector.hide();
  }

  // === PLAYER TURN ===

  startPlayerTurn() {
    if (this.state.roundOver) {
      this.endRound();
      return;
    }

    this.state.currentPlayer = 0;
    this.mode = MODE.ACTION_SELECT;
    this.clearSelections();
    this.messageBar.show('Your turn - choose an action');
    this.npcDisplay.say('idle');

    this.marketDisplay.disableInteraction();
    this.playerHand.disableInteraction();

    this.actionPanel.show({
      takeOne: () => this.enterTakeOneMode(),
      exchange: () => this.enterExchangeMode(),
      takeCamels: () => this.doTakeCamels(),
      sell: () => this.enterSellMode(),
    });
  }

  // --- Take One Good ---

  enterTakeOneMode() {
    this.mode = MODE.TAKE_ONE;
    this.messageBar.show('Click a goods card in the market to take it');

    if (this.state.players[0].hand.length >= HAND_LIMIT) {
      this.messageBar.show('Hand is full! Cannot take more cards.', '#FF6666');
      this.time.delayedCall(1500, () => this.startPlayerTurn());
      return;
    }

    this.actionPanel.showConfirmCancel(null, () => this.startPlayerTurn());

    this.marketDisplay.enableInteraction((sprite) => {
      if (sprite.card.type === 'camel') {
        this.messageBar.show("Can't take a camel this way. Use 'Take Camels' instead.", '#FF6666');
        return;
      }

      const idx = sprite.marketIndex;
      const result = takeOneGood(this.state, idx);
      if (result.success) {
        this.npcDisplay.say('player_take');
        this.finishPlayerAction(`Took 1 ${result.card.type}`);
      } else {
        this.messageBar.show(result.reason, '#FF6666');
      }
    });
  }

  // --- Take All Camels ---

  doTakeCamels() {
    const camelCount = this.state.market.filter(c => c.type === 'camel').length;
    if (camelCount === 0) {
      this.messageBar.show('No camels in market!', '#FF6666');
      this.time.delayedCall(1000, () => this.startPlayerTurn());
      return;
    }

    this.state.currentPlayer = 0;
    const result = takeAllCamels(this.state);
    if (result.success) {
      this.npcDisplay.say('player_take');
      this.finishPlayerAction(`Took ${result.count} camels`);
    } else {
      this.messageBar.show(result.reason, '#FF6666');
      this.time.delayedCall(1000, () => this.startPlayerTurn());
    }
  }

  // --- Exchange ---

  enterExchangeMode() {
    this.mode = MODE.EXCHANGE_TAKE;
    this.clearSelections();
    this.messageBar.show('Select goods cards from market to take (min 2)');

    this.actionPanel.showConfirmCancel(
      () => this.confirmExchangeTake(),
      () => this.startPlayerTurn()
    );

    this.marketDisplay.enableInteraction((sprite) => {
      if (sprite.card.type === 'camel') {
        this.messageBar.show("Can't take camels in an exchange", '#FF6666');
        return;
      }

      const idx = sprite.marketIndex;
      if (this.selectedMarketIndices.includes(idx)) {
        this.selectedMarketIndices = this.selectedMarketIndices.filter(i => i !== idx);
        sprite.setSelected(false);
      } else {
        this.selectedMarketIndices.push(idx);
        sprite.setSelected(true);
      }

      this.messageBar.show(`Selected ${this.selectedMarketIndices.length} market cards. Min 2, then Confirm.`);
    });
  }

  confirmExchangeTake() {
    if (this.selectedMarketIndices.length < 2) {
      this.messageBar.show('Must select at least 2 cards from market', '#FF6666');
      return;
    }

    this.mode = MODE.EXCHANGE_GIVE;
    const needed = this.selectedMarketIndices.length;
    this.messageBar.show(`Now select ${needed} cards from hand/herd to give back`);

    this.marketDisplay.disableInteraction();

    // Enable hand card selection
    this.playerHand.enableInteraction((sprite) => {
      const id = sprite.card.id;

      // Can't give back same type being taken
      const takeTypes = new Set(this.selectedMarketIndices.map(i => this.state.market[i].type));
      if (takeTypes.has(sprite.card.type)) {
        this.messageBar.show(`Can't return ${sprite.card.type} while taking it`, '#FF6666');
        return;
      }

      if (this.selectedHandCardIds.includes(id)) {
        this.selectedHandCardIds = this.selectedHandCardIds.filter(i => i !== id);
        sprite.setSelected(false);
      } else {
        this.selectedHandCardIds.push(id);
        sprite.setSelected(true);
      }

      this.updateExchangeGiveStatus();
    });

    // Show camel selector
    const herdSize = this.state.players[0].herd.length;
    if (herdSize > 0) {
      this.camelSelector.show(herdSize, (val) => {
        this.camelsToGive = val;
        this.updateExchangeGiveStatus();
      });
    }

    this.actionPanel.showConfirmCancel(
      () => this.doExchange(),
      () => this.startPlayerTurn()
    );
  }

  updateExchangeGiveStatus() {
    const needed = this.selectedMarketIndices.length;
    const giving = this.selectedHandCardIds.length + this.camelsToGive;
    this.messageBar.show(`Giving ${giving}/${needed} cards (${this.selectedHandCardIds.length} hand + ${this.camelsToGive} camels)`);
  }

  doExchange() {
    this.camelsToGive = this.camelSelector.getValue();
    const needed = this.selectedMarketIndices.length;
    const giving = this.selectedHandCardIds.length + this.camelsToGive;

    if (giving !== needed) {
      this.messageBar.show(`Must give exactly ${needed} cards (currently ${giving})`, '#FF6666');
      return;
    }

    this.state.currentPlayer = 0;
    const result = exchangeGoods(this.state, this.selectedMarketIndices, this.selectedHandCardIds, this.camelsToGive);

    if (result.success) {
      this.npcDisplay.say('player_take');
      const takenTypes = result.taken.map(c => c.type).join(', ');
      this.finishPlayerAction(`Exchanged for ${takenTypes}`);
    } else {
      this.messageBar.show(result.reason, '#FF6666');
    }
  }

  // --- Sell ---

  enterSellMode() {
    this.mode = MODE.SELL;
    this.clearSelections();
    this.messageBar.show('Select cards of one type from your hand to sell');

    this.actionPanel.showConfirmCancel(
      () => this.doSell(),
      () => this.startPlayerTurn()
    );

    this.playerHand.enableInteraction((sprite) => {
      const card = sprite.card;

      // If selecting a different type, clear previous selection
      if (this.selectedSellType && this.selectedSellType !== card.type) {
        this.selectedHandCardIds = [];
        this.selectedSellType = null;
        // Deselect all
        for (const s of this.playerHand.cardSprites) {
          s.setSelected(false);
        }
      }

      const id = card.id;
      if (this.selectedHandCardIds.includes(id)) {
        this.selectedHandCardIds = this.selectedHandCardIds.filter(i => i !== id);
        sprite.setSelected(false);
        if (this.selectedHandCardIds.length === 0) this.selectedSellType = null;
      } else {
        this.selectedHandCardIds.push(id);
        this.selectedSellType = card.type;
        sprite.setSelected(true);
      }

      const count = this.selectedHandCardIds.length;
      if (count > 0) {
        this.messageBar.show(`Selling ${count} ${this.selectedSellType}. Click Confirm to sell.`);
      } else {
        this.messageBar.show('Select cards of one type from your hand to sell');
      }
    });
  }

  doSell() {
    if (!this.selectedSellType || this.selectedHandCardIds.length === 0) {
      this.messageBar.show('Select cards to sell first', '#FF6666');
      return;
    }

    this.state.currentPlayer = 0;
    const result = sellCards(this.state, this.selectedSellType, this.selectedHandCardIds);

    if (result.success) {
      this.npcDisplay.say(result.count >= 3 ? 'player_sell_big' : 'player_sell');
      const total = result.tokensEarned.reduce((s, v) => s + v, 0);
      let msg = `Sold ${result.count} ${result.goodType} for ${total} rupees`;
      if (result.bonusEarned !== null) {
        msg += ` (+${result.bonusEarned} bonus!)`;
      }
      this.finishPlayerAction(msg);
    } else {
      this.messageBar.show(result.reason, '#FF6666');
    }
  }

  // === FINISH PLAYER ACTION ===

  finishPlayerAction(message) {
    this.mode = MODE.IDLE;
    this.actionPanel.hide();
    this.marketDisplay.disableInteraction();
    this.playerHand.disableInteraction();
    this.camelSelector.hide();
    this.clearSelections();

    this.messageBar.show(message, '#00FF88');
    this.refreshDisplay();

    if (this.state.roundOver) {
      this.time.delayedCall(1000, () => this.endRound());
      return;
    }

    endTurn(this.state);
    this.time.delayedCall(1200, () => this.startAITurn());
  }

  // === AI TURN ===

  startAITurn() {
    if (this.state.roundOver) {
      this.endRound();
      return;
    }

    this.mode = MODE.AI_TURN;
    this.state.currentPlayer = 1;
    this.messageBar.show(`${this.character.shortName} is thinking...`, '#AAAAAA');
    this.npcDisplay.say('thinking');

    this.time.delayedCall(800, () => {
      const decision = aiDecide(this.state, this.character);

      // NPC reacts to their own action
      if (decision.action === 'sell') {
        const count = decision.result?.count || 0;
        this.npcDisplay.say(count >= 3 ? 'sell_big' : 'sell');
      } else if (decision.action === 'take_camels') {
        this.npcDisplay.say('take_camels');
      } else if (decision.action === 'exchange') {
        this.npcDisplay.say('exchange');
      } else {
        this.npcDisplay.say('take_one');
      }

      this.messageBar.show(decision.description, '#FF9999');
      this.refreshDisplay();

      if (this.state.roundOver) {
        this.time.delayedCall(1500, () => this.endRound());
        return;
      }

      endTurn(this.state);
      this.time.delayedCall(1500, () => this.startPlayerTurn());
    });
  }

  // === ROUND END ===

  endRound() {
    this.actionPanel.hide();
    this.marketDisplay.disableInteraction();
    this.playerHand.disableInteraction();

    const result = scoreRound(this.state);
    const gameWinner = checkGameOver(this.state);
    const isGameOver = gameWinner !== null;

    if (!isGameOver) {
      const loser = 1 - result.sealWinner;
      prepareNextRound(this.state, loser);
    }

    this.time.delayedCall(500, () => {
      this.scene.start('RoundEndScene', {
        result,
        state: this.state,
        isGameOver,
      });
    });
  }
}
