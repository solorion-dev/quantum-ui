import * as F from './foundations'
import * as Fo from './forms'
import * as D from './display'
import * as Fb from './feedback'
import * as N from './navigation'
import * as S from './system'
import * as M from './motion'

export const DEMOS = {
  colors: F.Colors, typography: F.Typography, icons: F.Icons, spacing: F.Spacing, elevation: F.Elevation, brand: F.Brand,
  button: Fo.ButtonDemo, toggle: Fo.ToggleDemo,
  input: Fo.InputDemo, select: Fo.SelectDemo, combobox: Fo.ComboboxDemo, checkbox: Fo.CheckboxDemo, radio: Fo.RadioDemo,
  switch: Fo.SwitchDemo, slider: Fo.SliderDemo, otp: Fo.OtpDemo, 'date-picker': Fo.DatePickerDemo, 'file-upload': Fo.FileUploadDemo, form: Fo.FormDemo,
  card: D.CardDemo, badge: D.BadgeDemo, avatar: D.AvatarDemo, table: D.TableDemo, list: D.ListDemo, stat: D.StatDemo, chart: D.ChartDemo,
  timeline: D.TimelineDemo, code: D.CodeDemo, progress: D.ProgressDemo, skeleton: D.SkeletonDemo, empty: D.EmptyDemo,
  alert: Fb.AlertDemo, toast: Fb.ToastDemo, dialog: Fb.DialogDemo, 'alert-dialog': Fb.AlertDialogDemo, sheet: Fb.SheetDemo, drawer: Fb.DrawerDemo,
  popover: Fb.PopoverDemo, tooltip: Fb.TooltipDemo, 'hover-card': Fb.HoverCardDemo,
  tabs: N.TabsDemo, accordion: N.AccordionDemo, breadcrumb: N.BreadcrumbDemo, pagination: N.PaginationDemo, stepper: N.StepperDemo,
  dropdown: N.DropdownDemo, 'context-menu': N.ContextMenuDemo, command: N.CommandDemo, 'bottom-nav': N.BottomNavDemo, sidebar: N.SidebarDemo,
  resizable: N.ResizableDemo, 'scroll-area': N.ScrollAreaDemo, carousel: N.CarouselDemo, separator: N.SeparatorDemo,
  validation: S.ValidationDemo, data: S.DataDemo, notifications: S.NotificationsDemo, i18n: S.I18nDemo, access: S.AccessDemo, errors: S.ErrorsDemo, version: S.VersionDemo,
  'motion-presets': M.MotionPresetsDemo, 'motion-tokens': M.MotionTokensDemo, 'motion-scroll': M.MotionScrollDemo, 'motion-presence': M.MotionPresenceDemo,
  'motion-text': M.MotionTextDemo, 'motion-numbers': M.MotionNumbersDemo, 'motion-interaction': M.MotionInteractionDemo, 'motion-effects': M.MotionEffectsDemo,
  'motion-loaders': M.MotionLoadersDemo, 'motion-transitions': M.MotionTransitionsDemo
}
