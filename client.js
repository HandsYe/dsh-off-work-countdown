window.__ModuleLoader__.load({
  id: '@handsye/off-work-countdown',
  factory(require) {
    const React = require('react');
    const { createPortal } = require('react-dom');
    const h = React.createElement;
    const PACKAGE_NAME = '@handsye/off-work-countdown';
    const LOCALE_NS = 'off-work-countdown';
    const STORAGE_KEY = 'dsh-off-work-countdown:settings:v1';
    const POSITION_KEY = 'dsh-off-work-countdown:position:v1';
    const WINDOW_MARGIN = 8;
    const DEFAULT_SETTINGS = Object.freeze({ offWorkTime: '18:00', workdays: [1, 2, 3, 4, 5] });
    const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

    const dictionaries = {
      zh: {
        countdown: '距离下班',
        done: '下班啦',
        rest: '今日休息',
        dragInstructions: '拖动倒计时窗口，或使用方向键移动位置',
        positionSaved: '窗口位置已保存',
        todayTarget: '今天 {time} 下班',
        doneHint: '今日工作已完成，好好休息',
        restHint: '今天没有排班，好好生活',
        settings: '设置',
        editTitle: '倒计时设置',
        offWorkTime: '下班时间',
        workdays: '每周工作日',
        save: '保存',
        cancel: '取消',
        saved: '设置已保存',
        saveFailed: '设置已生效，但浏览器无法持久保存',
        invalidTime: '请选择有效的下班时间',
        noWorkdays: '请至少选择一天',
        sunday: '星期日',
        monday: '星期一',
        tuesday: '星期二',
        wednesday: '星期三',
        thursday: '星期四',
        friday: '星期五',
        saturday: '星期六',
        sundayShort: '日',
        mondayShort: '一',
        tuesdayShort: '二',
        wednesdayShort: '三',
        thursdayShort: '四',
        fridayShort: '五',
        saturdayShort: '六',
      },
      en: {
        countdown: 'Off work in',
        done: 'Off work!',
        rest: 'Rest day',
        dragInstructions: 'Drag the countdown window, or use the arrow keys to move it',
        positionSaved: 'Window position saved',
        todayTarget: 'Today at {time}',
        doneHint: 'Work is done for today. Enjoy your evening.',
        restHint: 'No work scheduled today. Enjoy your time off.',
        settings: 'Settings',
        editTitle: 'Countdown settings',
        offWorkTime: 'Off-work time',
        workdays: 'Weekly workdays',
        save: 'Save',
        cancel: 'Cancel',
        saved: 'Settings saved',
        saveFailed: 'Applied, but this browser could not save the settings',
        invalidTime: 'Choose a valid off-work time',
        noWorkdays: 'Select at least one day',
        sunday: 'Sunday',
        monday: 'Monday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
        thursday: 'Thursday',
        friday: 'Friday',
        saturday: 'Saturday',
        sundayShort: 'Sun',
        mondayShort: 'Mon',
        tuesdayShort: 'Tue',
        wednesdayShort: 'Wed',
        thursdayShort: 'Thu',
        fridayShort: 'Fri',
        saturdayShort: 'Sat',
      },
    };

    const styles = `
      .owc-card {
        box-sizing: border-box;
        position: fixed;
        z-index: 1000;
        width: min(380px, calc(100vw - 16px));
        max-height: calc(100vh - 16px);
        max-height: calc(100dvh - 16px);
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 8px 14px 12px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 14px;
        background: var(--dsw-alias-bg-layer-1);
        box-shadow: var(--dsw-elevation-prominent);
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        container-type: inline-size;
        cursor: grab;
      }
      .owc-card:active { cursor: grabbing; }
      .owc-card:focus-visible {
        outline: 2px solid var(--dsw-focus-ring-color); outline-offset: 2px;
      }
      .owc-main {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        touch-action: none; user-select: none;
      }
      .owc-heading { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; overflow: hidden; }
      .owc-icon {
        display: grid; place-items: center; flex: 0 0 auto;
        width: 34px; height: 34px; border-radius: 10px;
        color: var(--dsw-alias-brand-primary);
        background: var(--dsw-alias-button-primary-dimmed);
      }
      .owc-heading > div:last-child { min-width: 0; }
      .owc-title, .owc-hint { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .owc-title { font-size: 13px; font-weight: 600; line-height: 1.4; }
      .owc-hint { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4; }
      .owc-time-group { box-sizing: border-box; display: flex; align-items: center; gap: 10px; flex: 0 0 auto; }
      .owc-time {
        color: var(--dsw-alias-label-primary); font-size: 23px; font-weight: 650;
        line-height: 1.1; letter-spacing: .04em; font-variant-numeric: tabular-nums;
      }
      .owc-button, .owc-day, .owc-input {
        box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
        font: inherit; border-radius: 8px; cursor: pointer;
      }
      .owc-button { padding: 5px 10px; font-size: 12px; line-height: 1.5; }
      .owc-button:hover, .owc-day:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .owc-button:focus-visible, .owc-day:focus-visible, .owc-input:focus-visible {
        outline: 2px solid var(--dsw-focus-ring-color); outline-offset: 2px;
      }
      .owc-button-primary {
        border-color: var(--dsw-alias-brand-primary);
        background: var(--dsw-alias-button-primary-fill);
        color: var(--dsw-alias-label-primary-foreground);
      }
      .owc-button-primary:hover { background: var(--dsw-alias-button-primary-hover); }
      .owc-editor { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); }
      .owc-editor-title { margin: 0 0 10px; font-size: 12px; font-weight: 600; }
      .owc-form-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .owc-label { color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .owc-input { padding: 5px 8px; font-size: 12px; accent-color: var(--dsw-alias-brand-primary); }
      .owc-days { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
      .owc-day { min-width: 34px; padding: 4px 7px; font-size: 11px; line-height: 1.5; }
      .owc-day[aria-pressed="true"] {
        border-color: var(--dsw-alias-brand-primary);
        background: var(--dsw-alias-button-primary-dimmed);
        color: var(--dsw-alias-label-primary);
      }
      .owc-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
      .owc-notice { margin-top: 10px; font-size: 11px; line-height: 1.5; }
      .owc-notice-success { color: var(--dsw-alias-state-success-primary); }
      .owc-notice-error { color: var(--dsw-alias-state-error-primary); }
      @container (max-width: 360px) {
        .owc-heading { gap: 8px; }
        .owc-icon { width: 30px; height: 30px; }
        .owc-time { font-size: 20px; }
        .owc-time-group { gap: 7px; }
        .owc-time-group .owc-button { padding: 4px 7px; }
      }
    `;

    function normalizeSettings(value) {
      const source = value && typeof value === 'object' ? value : {};
      const offWorkTime = typeof source.offWorkTime === 'string' && TIME_PATTERN.test(source.offWorkTime)
        ? source.offWorkTime
        : DEFAULT_SETTINGS.offWorkTime;
      const workdays = Array.isArray(source.workdays)
        ? [...new Set(source.workdays.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))].sort()
        : DEFAULT_SETTINGS.workdays;
      return {
        offWorkTime,
        workdays: workdays.length > 0 ? workdays : [...DEFAULT_SETTINGS.workdays],
      };
    }

    function loadSettings() {
      try {
        const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
        return normalizeSettings(stored ? JSON.parse(stored) : DEFAULT_SETTINGS);
      } catch {
        return normalizeSettings(DEFAULT_SETTINGS);
      }
    }

    function saveSettings(settings) {
      try {
        if (typeof localStorage === 'undefined') return false;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        return true;
      } catch {
        return false;
      }
    }

    function normalizePosition(value) {
      if (!value || typeof value !== 'object') return null;
      if (!Number.isFinite(value.x) || !Number.isFinite(value.y)) return null;
      return { x: Math.round(value.x), y: Math.round(value.y) };
    }

    function clampPosition(position, viewportWidth, viewportHeight, size = {}) {
      const width = Math.min(size.width || 380, Math.max(0, viewportWidth - WINDOW_MARGIN * 2));
      const height = Math.min(size.height || 100, Math.max(0, viewportHeight - WINDOW_MARGIN * 2));
      const maxX = Math.max(WINDOW_MARGIN, viewportWidth - width - WINDOW_MARGIN);
      const maxY = Math.max(WINDOW_MARGIN, viewportHeight - height - WINDOW_MARGIN);
      return {
        x: Math.min(maxX, Math.max(WINDOW_MARGIN, Math.round(position.x))),
        y: Math.min(maxY, Math.max(WINDOW_MARGIN, Math.round(position.y))),
      };
    }

    function getDefaultPosition() {
      const viewportWidth = typeof window === 'undefined' ? 1280 : window.innerWidth;
      const viewportHeight = typeof window === 'undefined' ? 800 : window.innerHeight;
      return clampPosition(
        { x: viewportWidth - 404, y: viewportHeight - 220 },
        viewportWidth,
        viewportHeight,
      );
    }

    function loadPosition() {
      try {
        const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(POSITION_KEY);
        return (stored ? normalizePosition(JSON.parse(stored)) : null) || getDefaultPosition();
      } catch {
        return getDefaultPosition();
      }
    }

    function savePosition(position) {
      try {
        if (typeof localStorage === 'undefined') return false;
        localStorage.setItem(POSITION_KEY, JSON.stringify(position));
        return true;
      } catch {
        return false;
      }
    }

    function getCountdownState(now, settings) {
      const isWorkday = settings.workdays.includes(now.getDay());
      const [hours, minutes] = settings.offWorkTime.split(':').map(Number);
      const target = new Date(now);
      target.setHours(hours, minutes, 0, 0);
      const remainingMs = target.getTime() - now.getTime();
      if (!isWorkday) return { status: 'rest', remainingMs: 0 };
      if (remainingMs <= 0) return { status: 'done', remainingMs: 0 };
      return { status: 'counting', remainingMs };
    }

    function formatDuration(milliseconds) {
      const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
    }

    function ClockIcon() {
      return h('svg', {
        width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
      },
        h('circle', { cx: 12, cy: 12, r: 8.5, stroke: 'currentColor', strokeWidth: 1.8 }),
        h('path', {
          d: 'M12 7.5V12L15.5 14', stroke: 'currentColor', strokeWidth: 1.8,
          strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      );
    }

    function CountdownCard({ t }) {
      const [settings, setSettings] = React.useState(loadSettings);
      const [draft, setDraft] = React.useState(settings);
      const [now, setNow] = React.useState(() => new Date());
      const [editing, setEditing] = React.useState(false);
      const [notice, setNotice] = React.useState('');
      const [validationError, setValidationError] = React.useState('');
      const [position, setPosition] = React.useState(loadPosition);
      const positionRef = React.useRef(position);
      positionRef.current = position;
      const settingsButtonRef = React.useRef(null);
      const timeInputRef = React.useRef(null);
      const cardRef = React.useRef(null);
      const dragRef = React.useRef(null);

      React.useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
      }, []);

      React.useEffect(() => {
        if (notice !== 'saved') return undefined;
        const timer = setTimeout(() => setNotice(''), 2400);
        return () => clearTimeout(timer);
      }, [notice]);

      React.useEffect(() => {
        function keepVisible() {
          const rect = cardRef.current?.getBoundingClientRect();
          if (!rect) return;
          const current = positionRef.current;
          const next = clampPosition(current, window.innerWidth, window.innerHeight, rect);
          if (next.x === current.x && next.y === current.y) return;
          positionRef.current = next;
          setPosition(next);
          savePosition(next);
        }
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(keepVisible) : null;
        if (observer && cardRef.current) observer.observe(cardRef.current);
        window.addEventListener('resize', keepVisible);
        keepVisible();
        return () => {
          observer?.disconnect();
          window.removeEventListener('resize', keepVisible);
        };
      }, []);

      React.useEffect(() => {
        if (editing) timeInputRef.current?.focus();
      }, [editing]);

      function onDragStart(event) {
        if (event.button !== 0 || !cardRef.current) return;
        if (event.target.closest('button, input, select, textarea, a, [contenteditable="true"], .owc-editor')) return;
        const rect = cardRef.current.getBoundingClientRect();
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          originX: rect.left,
          originY: rect.top,
          lastPosition: { x: rect.left, y: rect.top },
        };
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture(event.pointerId);
        event.preventDefault();
      }

      function onDragMove(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId || !cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const next = clampPosition({
          x: drag.originX + event.clientX - drag.startX,
          y: drag.originY + event.clientY - drag.startY,
        }, window.innerWidth, window.innerHeight, rect);
        drag.lastPosition = next;
        positionRef.current = next;
        setPosition(next);
      }

      function onDragEnd(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        let next = drag.lastPosition;
        if (event.type === 'pointerup' && cardRef.current) {
          const rect = cardRef.current.getBoundingClientRect();
          next = clampPosition({
            x: drag.originX + event.clientX - drag.startX,
            y: drag.originY + event.clientY - drag.startY,
          }, window.innerWidth, window.innerHeight, rect);
          positionRef.current = next;
          setPosition(next);
        }
        dragRef.current = null;
        savePosition(next);
      }

      function onDragKeyDown(event) {
        if (event.target !== event.currentTarget) return;
        const deltas = {
          ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
        };
        const delta = deltas[event.key];
        if (!delta || !cardRef.current) return;
        event.preventDefault();
        const step = event.shiftKey ? 1 : 10;
        const rect = cardRef.current.getBoundingClientRect();
        const next = clampPosition({
          x: position.x + delta[0] * step,
          y: position.y + delta[1] * step,
        }, window.innerWidth, window.innerHeight, rect);
        positionRef.current = next;
        setPosition(next);
        savePosition(next);
      }

      const snapshot = getCountdownState(now, settings);
      const title = t(snapshot.status === 'counting' ? 'countdown' : snapshot.status);
      const hint = snapshot.status === 'counting'
        ? t('todayTarget').replace('{time}', settings.offWorkTime)
        : t(snapshot.status === 'done' ? 'doneHint' : 'restHint');

      function openEditor() {
        setDraft({ ...settings, workdays: [...settings.workdays] });
        setValidationError('');
        setNotice('');
        setEditing(true);
      }

      function closeEditor() {
        setEditing(false);
        settingsButtonRef.current?.focus();
      }

      function toggleDay(day) {
        setDraft((current) => ({
          ...current,
          workdays: current.workdays.includes(day)
            ? current.workdays.filter((item) => item !== day)
            : [...current.workdays, day].sort(),
        }));
        setValidationError('');
      }

      function submit(event) {
        event.preventDefault();
        if (!TIME_PATTERN.test(draft.offWorkTime)) {
          setValidationError('invalidTime');
          return;
        }
        if (draft.workdays.length === 0) {
          setValidationError('noWorkdays');
          return;
        }
        const next = normalizeSettings(draft);
        setSettings(next);
        setEditing(false);
        setNotice(saveSettings(next) ? 'saved' : 'saveFailed');
        settingsButtonRef.current?.focus();
      }

      const weekdayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

      return createPortal(h('section', {
        ref: cardRef, className: 'owc-card', tabIndex: 0,
        'aria-label': `${t('countdown')}. ${t('dragInstructions')}`,
        style: { left: position.x, top: position.y },
        onPointerDown: onDragStart, onPointerMove: onDragMove,
        onPointerUp: onDragEnd, onPointerCancel: onDragEnd,
        onLostPointerCapture: onDragEnd, onKeyDown: onDragKeyDown,
      },
        h('style', null, styles),
        h('div', { className: 'owc-main' },
          h('div', { className: 'owc-heading' },
            h('div', { className: 'owc-icon' }, h(ClockIcon)),
            h('div', null,
              h('div', { className: 'owc-title' }, title),
              h('div', { className: 'owc-hint' }, hint),
            ),
          ),
          h('div', { className: 'owc-time-group' },
            h('output', {
              className: 'owc-time', role: 'timer',
              'aria-label': `${title} ${formatDuration(snapshot.remainingMs)}`,
            }, formatDuration(snapshot.remainingMs)),
            h('button', {
              ref: settingsButtonRef, type: 'button', className: 'owc-button',
              'aria-expanded': editing, 'aria-controls': 'owc-settings',
              onClick: editing ? closeEditor : openEditor,
            }, t(editing ? 'cancel' : 'settings')),
          ),
        ),
        editing ? h('form', {
          id: 'owc-settings', className: 'owc-editor', onSubmit: submit,
          onKeyDown: (event) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            closeEditor();
          },
        },
          h('h3', { className: 'owc-editor-title' }, t('editTitle')),
          h('div', { className: 'owc-form-row' },
            h('label', { className: 'owc-label', htmlFor: 'owc-time-input' }, t('offWorkTime')),
            h('input', {
              id: 'owc-time-input', ref: timeInputRef, className: 'owc-input', type: 'time', required: true,
              'aria-invalid': validationError === 'invalidTime',
              'aria-describedby': validationError === 'invalidTime' ? 'owc-validation-error' : undefined,
              value: draft.offWorkTime,
              onChange: (event) => {
                setDraft((current) => ({ ...current, offWorkTime: event.target.value }));
                setValidationError('');
              },
            }),
          ),
          h('div', {
            className: 'owc-days', role: 'group', 'aria-label': t('workdays'),
            'aria-invalid': validationError === 'noWorkdays',
            'aria-describedby': validationError === 'noWorkdays' ? 'owc-validation-error' : undefined,
          },
            weekdayNames.map((name, day) => h('button', {
              key: name, type: 'button', className: 'owc-day',
              title: t(name), 'aria-label': t(name), 'aria-pressed': draft.workdays.includes(day),
              onClick: () => toggleDay(day),
            }, t(`${name}Short`))),
          ),
          validationError ? h('div', {
            id: 'owc-validation-error', className: 'owc-notice owc-notice-error', role: 'alert',
          }, t(validationError)) : null,
          h('div', { className: 'owc-actions' },
            h('button', { type: 'button', className: 'owc-button', onClick: closeEditor }, t('cancel')),
            h('button', { type: 'submit', className: 'owc-button owc-button-primary' }, t('save')),
          ),
        ) : null,
        !editing && notice ? h('div', {
          className: `owc-notice ${notice === 'saved' ? 'owc-notice-success' : 'owc-notice-error'}`,
          role: notice === 'saved' ? 'status' : 'alert',
        }, t(notice)) : null,
      ), document.body);
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(LOCALE_NS, dictionaries), 'off-work-countdown: dictionaries');
      const t = ctx.locale.bind(LOCALE_NS);
      const LocalizedCard = () => h(CountdownCard, { t });
      ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock', id: 'off-work-countdown', order: 5,
        label: () => t('countdown'),
      }, LocalizedCard));
    }

    return {
      name: PACKAGE_NAME,
      inject: ['slots', 'locale'],
      apply,
      _test: {
        normalizeSettings, getCountdownState, formatDuration, loadSettings, saveSettings,
        normalizePosition, clampPosition, loadPosition, savePosition,
      },
    };
  },
});
