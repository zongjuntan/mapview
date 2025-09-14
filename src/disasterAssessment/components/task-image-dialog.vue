<template>
  <el-dialog
    :visible.sync="visible"
    title="巡检照片"
    width="980px"
    class="no-scroll-dialog picDialog"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @closed="$emit('closed')"
  >
    <div class="relative imgPre">
      <el-tabs value="0" type="card" tab-position="top">
        <el-tab-pane
          v-for="(item, index) in group"
          :key="index + ''"
          :label="`${item.lineName}`"
          :name="index"
        >
          <el-select
            class="inputWidth homePointInput"
            popper-class="homePointInput"
            v-model="imageType"
            placeholder="选择照片类型"
            size="small"
            clearable
            @change="imageTypeChange"
          >
            <el-option
              :key="item.dictKey"
              :label="item.dictValue"
              :value="item.dictKey"
              v-for="item of imageTypes"
            ></el-option>
          </el-select>
          <el-scrollbar class="h-120 bg-gray-100" v-loading="loading">
            <div class="flex flex-wrap gap-2 p-2">
              <div
                v-for="(image, index) of getImages(item)"
                v-show="!imageType || image.type === imageType"
                :key="index"
                class="w-36 bg-white shadow rounded overflow-hidden flex flex-col posImgCon"
                @click="showImage(getImages(item), image, index)"
              >
                <img
                  alt=""
                  v-lazy="
                    `/uav-cloud/api/biz-base/image/get-image-scale?id=${image.id}`
                  "
                  class="w-36 border-0 outline-0"
                  style="height: 112px"
                />
                <div
                  class="imgDownload"
                  @click.stop="downloadSingleImages(image)"
                >
                  <i class="el-icon-download"></i>
                </div>
                <span class="w-full leading-6 truncate px-2 text-xs" :title="image.towerName">
                  {{ image.towerName }}
                </span>
                <span
                  class="w-full truncate px-2 text-xs truncate2"
                  :title="image.targetName"
                  @mouseover="isTextOverflowing"
                >
                  {{ image.targetName }}
                </span>
              </div>
            </div>
          </el-scrollbar>
        </el-tab-pane>
      </el-tabs>
      <div v-if="hasPullingImage()" class="absolute right-1 top-10">
        <div
          class="flex gap-1 items-center text-yellow-500 px-4 py-1 rounded bg-red-50"
        >
          <i class="el-icon-info"></i>
          <span>存在{{ hasPullingImage() }}张照片正在拉取中，请稍后……</span>
        </div>
      </div>
      <div v-if="hasPullFailedImage()" class="absolute right-1 top-2">
        <div
          class="flex gap-1 items-center text-red-500 px-4 py-1 rounded bg-red-50"
        >
          <i class="el-icon-info"></i>
          <span>存在{{ hasPullFailedImage() }}张拉取失败的照片</span>
          <span
            class="font-semibold cursor-pointer underline"
            @click="rePullImage"
          >
            重新拉取
          </span>
        </div>
      </div>
      <div
        v-if="
          hasPushFailedImage() &&
          task.cloudDiskPlanId &&
          ((task.powerGridFlag == 1 && task.taskType == 0) ||
            (task.powerGridFlag == 2 && task.taskType == 0) ||
            (task.powerGridFlag == 5 && task.taskType == 0) ||
            (task.powerGridFlag == 3 && task.taskType == 0) ||
            (task.powerGridFlag == 4 && task.taskType == 0))
        "
        class="absolute right-1 top-2"
      >
        <div
          class="flex gap-1 items-center text-red-500 px-4 py-1 rounded bg-red-50"
        >
          <i class="el-icon-info"></i>
          <span>存在{{ hasPushFailedImage() }}张推送云盘失败的照片</span>
          <span
            class="font-semibold cursor-pointer underline"
            @click="rePushImage"
          >
            重新推送
          </span>
        </div>
      </div>
      <el-button type="primary" @click.stop="downloadAllImage" class="imgPre"
      ><i class="el-icon-download"></i
      ><span style="margin-left: 3px">下载任务图片</span></el-button
      >
    </div>
    <viewer
      v-if="selectedImages.length"
      ref="viewer"
      rebuild
      :images="selectedImages"
      :options="{ title: false, rotatable: false, flippable: false }"
      @inited="viewer = $event"
    >
      <img
        v-for="(selectedImage, key) of selectedImages"
        :key="key"
        width="0"
        height="0"
        class="invisible-img"
        crossorigin="anonymous"
        :src="selectedImage"
        alt="Delayed Image"
      />
    </viewer>
    <taskImageViewer ref="taskImageViewer"/>
  </el-dialog>
</template>

<script>
import * as ImageAPI from "@/api/uav/base/image";
// import "viewerjs/dist/viewer.css";
import * as TaskAPI from "@/api/uav/base/task";
import {component as Viewer} from "v-viewer";
import taskImageViewer from './task-image-viewer.vue'

export default {
  components: {Viewer, taskImageViewer},
  name: "UavCloudWebToViteTaskImageDialog",
  props: {
    task: {
      type: Object,
    },
  },
  data() {
    return {
      loading: true,
      viewer: null,
      images: [],
      selectedImages: [],
      visible: true,
      imageTypes: [
        {dictKey: "V", dictValue: "可见光"},
        {dictKey: "R", dictValue: "红外"},
        {dictKey: "", dictValue: "全部"},
      ],
      imageType: "",
      group: [],
      paramsData: {}, // 任务参数设置
    };
  },
  async mounted() {
    const {data} = await ImageAPI.getByTaskId(this.task.id);
    const paramsData = await TaskAPI.getSettingAndTaskRouterByTaskId(this.task.id);
    this.paramsData = paramsData?.data?.data || {};
    this.images = data.data;
    this.loading = false;

    this.group = await this.groupTowers(); // 在组件挂载后获取数据

    // const { data } = await import('./data/image.json')
    // this.images = data;
    // this.loading = false;
  },
  methods: {
    downloadSingleImages(img) {
      this.$confirm("确定下载这张图片吗?", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        const url = `/uav-cloud/api/biz-base/image/get-image?id=${img.id}`;
        const link = document.createElement("a");
        link.href = url;
        let name = img.name.substring(img.name.lastIndexOf("/") + 1);
        link.download = name || "image.jpg";
        link.click();
        link.remove();
      });
    },
    downloadAllImage() {
      this.$confirm("确定下载全部图片吗?", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        window.open(
          "/uav-cloud/api/biz-base/image/download-by-task-id?taskId=" +
          this.task.id
        );
      });
    },
    isTextOverflowing(element) {
      const lineHeight = parseInt(
        window.getComputedStyle(element.target).lineHeight
      );
      const maxHeight = lineHeight * 2;
      element.target.scrollHeight > maxHeight
        ? (element.target.title = element.target.textContent)
        : (element.target.title = "");
    },
    imageTypeChange() {
    },
    hasPullingImage() {
      return this.images.filter((item) => item.isPullSuccess === null).length;
    },
    hasPullFailedImage() {
      return this.images.filter((item) => item.isPullSuccess != null && !item.isPullSuccess).length;
    },
    hasPushFailedImage() {
      return this.images.filter((item) => item.isPushSuccess != null && !item.isPushSuccess).length;
    },
    async rePullImage() {
      await ImageAPI.rePullImage(this.task.id);

      this.$message({
        type: "success",
        message: "已重新请求拉取照片，请耐心等待。",
      });
    },
    async rePushImage() {
      await ImageAPI.rePushImage(this.task.id);

      this.$message({
        type: "success",
        message: "已重新推送照片，请耐心等待。",
      });
    },
    async showImage(images, file, index) {
      // 360全景任务或应急巡检时进入全景照片预览
      if (((this.task?.powerGridFlag == 1||this.task?.powerGridFlag==2) && this.task.taskType == 4)||(this.task?.powerGridFlag==8&&this.paramsData?.setting?.emergencyPhotoType==1)) {
        // const list = [{id:"9b6162ba-b766-47d5-a5a9-9adf68829d9e"},{id: "cca380d8-de3d-4da9-92cb-517a5ea30f4c"}]
        this.$refs.taskImageViewer.openDialog(images, index)
        return
      }
      this.selectedImages = images.map(
        (file) => `/uav-cloud/api/biz-base/image/get-image?id=${file.id}`
      );
      await this.$nextTick();
      // this.viewer.show();
      // this.viewer.index = index;

      // 等待图片完全加载
      const img = new Image();
      img.src = this.selectedImages[index];
      img.onload = () => {
        this.viewer.show();
        this.viewer.index = index;
      };
    },
    getImages(group) {
      if (!group.lineId && !group.taskRouteList) {
        return this.images.reduce((p, img) => {
          if (
            !this.task.taskRouteList.some((e) => e.poleId === img.poleId) ||
            !img.poleId
          ) {
            p.push({
              ...img,
              towerName: "未知杆塔",
            });
          }
          return p;
        }, []);

        // return this.images.map((image) => {
        //   return {
        //     ...image,
        //     towerName: '未知杆塔',
        //   };
        // });
      } else {
        const images = this.images.filter(
          (image) => image.lineId === group.lineId && image.lineId
        );
        return images.map((image) => {
          return {
            ...image,
            towerName: group.taskRouteList?.find(
              (item) => item.poleId === image.poleId && item.poleId
            )?.towerName,
          };
        });
      }
    },
    async groupTowers() {
      const group = [];
        const {data: response} = await TaskAPI.getLineAndTowerNameByTaskId(
          this.task.id,
          this.task.powerGridFlag
        );
        this.task.taskRouteList = response.data;
         if(this.task.taskType != -1){
          for (const taskRoute of this.task.taskRouteList) {
            let item = group.find((item) => item.lineId === taskRoute.lineId);
            if (!item) {
              item = {
                lineId: taskRoute.lineId,
                lineName: taskRoute.lineName,
                taskRouteList: [],
              };
              group.push(item);
            }
            item.taskRouteList.push(taskRoute);
          }
         }

      group.push({
        lineId: null,
        lineName: "未分类的照片",
      });
      return group;
    },
  },
};
</script>

<style lang="scss" scoped>
.picDialog {
  ::v-deep .el-dialog {
    .el-dialog__body {
      padding: 10px 20px;
      color: #606266;
      font-size: 14px;
      word-break: break-all;
    }
  }
}

.truncate2 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: normal;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  display: -webkit-box;
}

::v-deep .el-tabs--top {
  .el-tabs__item {
    &.is-top {
      border: unset;
    }
  }
}

::v-deep .el-tabs--card {
  & > .el-tabs__header {
    border-bottom: 1px solid #578df97d;
    padding-bottom: 1px;
  }
}

.imgPre {
  display: flex;
  flex-direction: column;
  row-gap: 10px;

  .imgPre {
    align-self: flex-end;
  }
}

.posImgCon {
  position: relative;

  .imgDownload {
    position: absolute;
    top: 0;
    right: 0;
    background: #2d2d2d96;
    padding: 2px 5px;
    border-radius: 0 0 0 5px;
    color: #0f64b9;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: #0f3f7696;
      transform: scale(1.3);
      font-weight: 800;
      color: #0979ea;
    }
  }
}
</style>
