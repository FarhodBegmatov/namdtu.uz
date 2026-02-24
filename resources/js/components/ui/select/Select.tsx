import * as React from "react";
import ReactSelect, { type GroupBase, type Props } from "react-select";
import {
  ClearIndicator,
  DropdownIndicator,
  MultiValueRemove,
  Option,
} from "./ReactSelectCustomComponents";
import { defaultClassNames, defaultStyles } from "./helper";

const Select = <
  Option = unknown,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>({
  components,
  classNames,
  styles,
  ...props
}: Props<Option, IsMulti, Group>) => {
  return (
    <ReactSelect
      unstyled
      components={{
        DropdownIndicator,
        ClearIndicator,
        MultiValueRemove,
        Option,
        ...components,
      }}
      classNames={{
        ...defaultClassNames,
        ...classNames,
      }}
      styles={{
        ...defaultStyles,
        ...styles,
      }}
      {...props}
    />
  );
};

export { Select };
export default Select;
