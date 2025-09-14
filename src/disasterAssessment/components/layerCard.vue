<template>
  <div class="layers-card-box">
    <div class="layer-card-containers">
      <el-tree ref="tree" node-key="id" show-checkbox :data="treeData" :props="defaultProps"
        :default-checked-keys="checkedKey" :filter-node-method="filterNode" :indent="10" default-expand-all
        class="graph-tree" :check-strictly="true" @check-change="handleCheckChange">
        <div slot-scope="{ node, data }" class="custom-tree-node">
          <span class="tree-node-label" :title="node.label" :data-key="data.id">{{ node.label }}</span>
        </div>
      </el-tree>
    </div>
  </div>
</template>

<script>
// import {getDeviceType} from '@/api/overview'
import { mapGetters } from "vuex";
export default {
  name: 'layerCard',
  props: {
    checkedKey: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    ...mapGetters(["userBureacode"]),
  },
  data() {
    return {
      treeData: [
        {
          label: '电网图层', id: "station", value: 'station', disabled: true,
          children: [
            { id: 'gatewayInfo', label: '主网架构' },
            { id: 'userProtectionLine', label: '配电架构' },
          ]
        },
        {
          label: '缺陷等级', id: "terminal", value: 'terminal', disabled: true, children: [
            { id: 'gatewayInfo', label: '紧急' },
            { id: 'userProtectionLine', label: '重大' },
            { id: 'BDWYMonitoring', label: '一般' },
            { id: 'powerTool', label: '其他' },
          ]
        },
        {
          label: '缺陷类型', id: "servicebd", value: 'servicebd', disabled: true, children: [
            { label: '断杆', id: "accuracy", value: 'accuracy' },
            { label: '杆塔倾斜', id: "triangleNest", value: 'triangleNest' },
            { label: '绝缘子破损', id: "convection", value: 'convection' },
            { label: '导线票挂物', id: "ionosphere", value: 'ionosphere' },
          ]
        },
        {
          label: '照片复核状态', id: "servicebd2", value: 'servicebd', disabled: true, children: [
            { label: '已修复', id: "accuracy", value: 'accuracy' },
            { label: '未复核', id: "triangleNest", value: 'triangleNest' },
          ]
        },
      ],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      needCheckName: [
        '自然灾害'
      ]
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.getDeviceList();
    })
  },
  methods: {
    // isCheckedByDefault(data){
    //   if(data.isDefaultChecked){
    //     this.checkedKey.push(data.id);
    //     return true;
    //   } 
    //   return false
    // },
    getDeviceList() {
      // getDeviceType().then(res=>{
      //     if(res.code==200){
      //         let deviceTypes=res.data.map((item,index)=>{
      //             item.label=item.typeName;
      //             item.id=item.typeId;
      //             item.value=item.id;
      //             return item;
      //         })
      //        this.treeData[1].children=deviceTypes;

      //     }else{
      //         // this.$message.warning('全部终端图层' + (res.msg ? '：' + res.msg : ''))
      //     }
      // })
    },
    handleCheckChange(data, flag) {
      this.$emit('check', { data, flag });
    },
    filterNode(value, data) {
      if (!value) { return true; }
      return data.label.indexOf(value) !== -1;
    },
    nodeExpand(data, node, cur = {}) {
      if (parseFloat(node.level) >= 1) {
        this.$nextTick(() => {
          const className = data.legend ? '_noCheck' : 'showCheck'
          if (cur.node?.childNodes?.length) {
            cur.$el && cur.$el.childNodes[1].setAttribute('data-class', className);
          }
        });
      }
    },
  },


}
</script>

<style lang="scss" scoped>
::v-deep .el-checkbox__input.is-disabled {
  display: none !important;
}

::v-deep .graph-tree>.el-tree-node:first-child .el-checkbox {
  // margin-left:-15px !important;
}

.layers-card-box {
  position: absolute;
  left: 10px;
  top: 32px;
  width: 234px;
  height: auto;
  font: 15px 'Microsoft Yahei';
  box-shadow: inset 0px 0px 10px 0px #a3c3ea;
  border-radius: 2px;
  // border: 1px solid #f5f5f5;
  pointer-events: all;
  color: #333;
  padding: 10px;
  z-index: 999;
  transition: 0.3s linear;
  background: #061532;
  max-height: 424px;
  overflow-y: scroll;
  .layer-card-containers {
    width: 100%;

  }
}

::v-deep .graph-tree.el-tree {
  min-width: 100%;
  // margin-left: -5px;
  // margin-right: -5px;
  font-size: 14px;
  color: #333;

  .is-leaf+.el-checkbox.is-disabled {
    display: none !important;
  }

  .noInput {
    display: flex;
    align-items: center;
  }

  .noInput1 span {
    color: #333;
    font-weight: 900;
  }

  .el-tree-node__content {
    height: fit-content;
    align-items: center;
    transition: all .3s;

    .el-checkbox {
      align-self: flex-start;
    }
  }

  >.el-tree-node>.el-tree-node__content {
    // background: #f5f5f5;
    margin: 0 0 5px 0;
    font-weight: bold;
  }

  .el-tree-node.is-current>.el-tree-node__content {
    // background-color: #eef9ff;
    color: #006cff;
  }

  .el-tree-node .el-checkbox__input>.el-checkbox__inner {
    display: block !important;
  }

  .el-tree-node:focus>.el-tree-node__content {
    // background-color: #eef9ff;
  }

  div[data-class="showCheck"]>.el-tree-node {
    label {
      display: flex;
      height: 14px;
      align-items: center;
      align-self: center;
    }
  }

  div[data-class="_noCheck"]>.el-tree-node {
    label {
      display: none;
    }
  }
}

// 子节点
.custom-tree-node {
  flex: 1;
  display: inline-grid;
  grid-template-columns: auto 1fr auto;
  justify-content: start;
  align-items: center;
  color: #74B9EA;
  &.custom-tree-node.legendNode {
    //   --legend-wd: 18px;
    //   grid-template-columns: var(--legend-wd) 1fr auto !important;
  }

  .tree-node-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

// 图标
.color-style,
.icon-style {
  margin: 0 10px 0 0;
  display: inline-block;
  vertical-align: middle;
  border: 1px solid var(--border);
}

.color-style {
  --size: 32px;
  width: var(--size);
  height: 12px;
}

.icon-style {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  border: none;

  img {
    width: 100%;
  }
}
</style>